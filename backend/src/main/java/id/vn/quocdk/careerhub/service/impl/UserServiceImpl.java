package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.request.CreateUserRequest;
import id.vn.quocdk.careerhub.dto.request.RegisterRequest;
import id.vn.quocdk.careerhub.dto.request.UpdateUserRequest;
import id.vn.quocdk.careerhub.dto.response.CurrentUserResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserInfoResponse;
import id.vn.quocdk.careerhub.dto.response.UserResponse;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.DuplicateEmailException;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.FileService;
import id.vn.quocdk.careerhub.service.UserService;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to UserUseCase.cs in the old .NET backend.
 */
@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileService fileService;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder, FileService fileService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.fileService = fileService;
    }

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(email);
        }

        User user = User.builder()
                .name(request.getName())
                .email(email)
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.CANDIDATE)
                .isDelete(false)
                .build();

        return UserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional(readOnly = true)
    public CurrentUserResponse getCurrentUser(UUID userId) {
        User user = findActiveUser(userId);
        return CurrentUserResponse.from(user);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserInfoResponse> getUsers(String search, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }

        String normalizedSearch = StringUtils.hasText(search) ? search.trim() : null;
        Page<User> result = userRepository.search(normalizedSearch, PageRequest.of(page - 1, pageSize));

        PageResponse<UserInfoResponse> response = new PageResponse<>();
        response.setItems(result.getContent().stream().map(UserInfoResponse::from).toList());
        response.setPage(page);
        response.setPageSize(pageSize);
        response.setTotalCount(result.getTotalElements());
        return response;
    }

    @Override
    @Transactional
    public CurrentUserResponse updateUser(UUID userId, UpdateUserRequest request) {
        User user = findActiveUser(userId);

        if (request.getName() != null) {
            if (!StringUtils.hasText(request.getName())) {
                throw new IllegalArgumentException("Name cannot be empty");
            }
            user.setName(request.getName());
        }

        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }

        if (StringUtils.hasText(request.getPassword())) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        return CurrentUserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public void deleteUser(UUID userId) {
        User user = userRepository.findById(userId)
                .filter(u -> !u.isDelete())
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        user.setDelete(true);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public CurrentUserResponse createUser(CreateUserRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new DuplicateEmailException(email);
        }

        User user = User.builder()
                .name(request.getName())
                .email(email)
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole() != null ? request.getRole() : UserRole.CANDIDATE)
                .isDelete(false)
                .build();

        return CurrentUserResponse.from(userRepository.save(user));
    }

    @Override
    @Transactional
    public void updateAvatar(UUID userId, MultipartFile file) {
        User user = findActiveUser(userId);
        user.setAvatar(fileService.uploadFile(file));
        userRepository.save(user);
    }

    private User findActiveUser(UUID userId) {
        return userRepository.findById(userId)
                .filter(u -> !u.isDelete())
                .orElseThrow(() -> new NoSuchElementException("Account not found"));
    }
}
