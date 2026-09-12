package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.CreateUserRequest;
import id.vn.quocdk.careerhub.dto.request.RegisterRequest;
import id.vn.quocdk.careerhub.dto.request.UpdateUserRequest;
import id.vn.quocdk.careerhub.dto.response.CurrentUserResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserInfoResponse;
import id.vn.quocdk.careerhub.dto.response.UserResponse;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to IUserUseCase / UserUseCase.cs in the old .NET backend.
 */
public interface UserService {

    UserResponse register(RegisterRequest request);

    CurrentUserResponse getCurrentUser(UUID userId);

    PageResponse<UserInfoResponse> getUsers(String search, int page, int pageSize);

    CurrentUserResponse updateUser(UUID userId, UpdateUserRequest request);

    void deleteUser(UUID userId);

    CurrentUserResponse createUser(CreateUserRequest request);

    void updateAvatar(UUID userId, MultipartFile file);
}
