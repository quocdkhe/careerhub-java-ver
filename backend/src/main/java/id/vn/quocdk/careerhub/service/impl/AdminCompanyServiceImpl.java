package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.request.RegisterHrCompanyRequest;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyTaxCodeInfoResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.DuplicateEmailException;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.AdminCompanyService;
import id.vn.quocdk.careerhub.service.EmailService;
import id.vn.quocdk.careerhub.service.VietQrBusinessService;
import id.vn.quocdk.careerhub.util.SlugGenerator;
import java.time.Instant;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Equivalent to AdminCompanyUseCase.cs in the old .NET backend.
 */
@Service
public class AdminCompanyServiceImpl implements AdminCompanyService {

    private static final Logger log = LoggerFactory.getLogger(AdminCompanyServiceImpl.class);

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final VietQrBusinessService vietQrBusinessService;

    public AdminCompanyServiceImpl(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            VietQrBusinessService vietQrBusinessService) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.vietQrBusinessService = vietQrBusinessService;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CompanyRegistrationResponse> getCompanyRegistrations(int page, int limit, String status) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }

        Boolean statusFilter = parseCompanyRegistrationStatus(status);
        Page<User> result = userRepository.findCompanyRegistrations(
                UserRole.HR, statusFilter, PageRequest.of(page - 1, limit));

        PageResponse<CompanyRegistrationResponse> response = new PageResponse<>();
        response.setItems(result.getContent().stream().map(CompanyRegistrationResponse::from).toList());
        response.setPage(page);
        response.setPageSize(limit);
        response.setTotalCount(result.getTotalElements());
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyRegistrationDetailResponse getCompanyRegistration(UUID uid) {
        User hrUser = findRegistrationUser(uid);
        return CompanyRegistrationDetailResponse.from(hrUser);
    }

    @Override
    @Transactional
    public void approveCompanyRegistration(UUID uid) {
        User hrUser = findRegistrationUser(uid);

        Company company = hrUser.getCompany();
        company.setStatus(true);
        companyRepository.save(company);

        try {
            emailService.sendEmail(
                    hrUser.getEmail(),
                    "Công ty của bạn đã được xác minh - CareerHub",
                    buildCompanyApprovedEmailBody(hrUser.getName(), company.getName()));
        } catch (Exception ex) {
            log.error("Failed to send company-approved email to {}", hrUser.getEmail(), ex);
        }
    }

    private User findRegistrationUser(UUID companyId) {
        return userRepository.findByRoleAndCompanyId(UserRole.HR, companyId)
                .orElseThrow(() -> new NoSuchElementException("Company registration not found"));
    }

    private static String buildCompanyApprovedEmailBody(String hrName, String companyName) {
        return """
                <div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
                    <p>Xin chào <strong>%s</strong>,</p>

                    <p>
                        Chúng tôi vui mừng thông báo rằng công ty
                        <strong>%s</strong> của bạn đã được Admin xác minh thành công
                        trên <strong>CareerHub</strong>.
                    </p>

                    <div style="background-color: #f5f7fa; border-left: 4px solid #16a34a; padding: 12px 16px; margin: 20px 0;">
                        <strong>Trạng thái: Đã xác minh</strong>
                        <p style="margin: 6px 0 0;">
                            Tài khoản HR của bạn đã được kích hoạt và có thể sử dụng các chức năng dành cho nhà tuyển dụng.
                        </p>
                    </div>

                    <p>
                        Bạn có thể đăng nhập vào CareerHub để đăng tin tuyển dụng,
                        quản lý tin tuyển dụng và bắt đầu tiếp nhận ứng viên.
                    </p>

                    <p>
                        Cảm ơn bạn đã lựa chọn và đồng hành cùng <strong>CareerHub</strong>.
                    </p>

                    <p style="margin-top: 30px;">
                        Trân trọng,<br>
                        <strong>Đội ngũ CareerHub</strong>
                    </p>

                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 25px 0;">

                    <p style="font-size: 12px; color: #888;">
                        Đây là email được gửi tự động từ hệ thống CareerHub. Vui lòng không trả lời email này.
                    </p>
                </div>""".formatted(hrName, companyName);
    }

    @Override
    @Transactional
    public void createCompany(RegisterHrCompanyRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already exists");
        }

        long now = Instant.now().toEpochMilli();
        Company company = Company.builder()
                .name(request.getCompanyName())
                .websiteUrl(request.getWebsiteUrl())
                .taxCode(request.getTaxCode())
                .country(request.getCountry())
                .companyType(request.getCompanyType())
                .teamSize(request.getTeamSize())
                .overview(request.getOverview())
                .ercFileUrl(request.getErcFileUrl())
                .status(true)
                .slug(SlugGenerator.generateSlug(request.getCompanyName()) + "-" + now)
                .createdBy(email)
                .updatedBy(email)
                .build();
        companyRepository.save(company);

        User hrUser = User.builder()
                .name(request.getHrName())
                .email(email)
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(UserRole.HR)
                .isDelete(false)
                .company(company)
                .createdBy(email)
                .updatedBy(email)
                .build();

        try {
            userRepository.save(hrUser);
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            throw new DuplicateEmailException(email);
        }
    }

    @Override
    public CompanyTaxCodeInfoResponse checkTaxCode(String taxCode) {
        return vietQrBusinessService.getBusinessByTaxCode(taxCode);
    }

    private static Boolean parseCompanyRegistrationStatus(String status) {
        if (!StringUtils.hasText(status)) {
            return null;
        }

        return switch (status.trim().toLowerCase()) {
            case "pending" -> false;
            case "approved" -> true;
            default -> throw new IllegalArgumentException("Status must be pending or approved");
        };
    }
}
