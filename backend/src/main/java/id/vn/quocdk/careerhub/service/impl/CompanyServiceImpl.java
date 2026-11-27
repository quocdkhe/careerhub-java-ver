package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.request.RegisterHrCompanyRequest;
import id.vn.quocdk.careerhub.dto.response.CompanyBranchResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyCardResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.CompanyBranch;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.DuplicateEmailException;
import id.vn.quocdk.careerhub.repository.CompanyBranchRepository;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.CompanyService;
import id.vn.quocdk.careerhub.service.EmailService;
import id.vn.quocdk.careerhub.util.SlugGenerator;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class CompanyServiceImpl implements CompanyService {

    private static final Logger log = LoggerFactory.getLogger(CompanyServiceImpl.class);

    private final CompanyRepository companyRepository;
    private final CompanyBranchRepository companyBranchRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    public CompanyServiceImpl(
            CompanyRepository companyRepository,
            CompanyBranchRepository companyBranchRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            EntityManager entityManager,
            ObjectMapper objectMapper) {
        this.companyRepository = companyRepository;
        this.companyBranchRepository = companyBranchRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.entityManager = entityManager;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public void registerHrCompany(RegisterHrCompanyRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email đã tồn tại trên hệ thống");
        }
        if (StringUtils.hasText(request.getTaxCode())
                && companyRepository.existsByTaxCode(request.getTaxCode().trim())) {
            throw new IllegalArgumentException("Mã số thuế đã được sử dụng để đăng ký công ty khác");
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
                .status(false)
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
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateEmailException(email);
        }

        try {
            emailService.sendEmail(
                    email,
                    "Đã nhận yêu cầu đăng ký HR - CareerHub",
                    buildRegistrationSubmittedEmailBody(request.getHrName(), request.getCompanyName()));
        } catch (Exception ex) {
            log.error("Failed to send registration-submitted email to {}", email, ex);
        }
    }

    private static String buildRegistrationSubmittedEmailBody(String hrName, String companyName) {
        return """
                <div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
                    <p>Xin chào <strong>%s</strong>,</p>
                    <p>Cảm ơn bạn đã đăng ký tài khoản HR trên <strong>CareerHub</strong>.</p>
                    <p>Chúng tôi đã tiếp nhận yêu cầu đăng ký tài khoản cho công ty <strong>%s</strong>.</p>
                    <div style="background-color: #f5f7fa; border-left: 4px solid #2563eb; padding: 12px 16px; margin: 20px 0;">
                        <strong>Trạng thái: Đang chờ xét duyệt</strong>
                        <p style="margin: 6px 0 0;">Yêu cầu đăng ký của bạn đang được Admin kiểm tra và xác minh.</p>
                    </div>
                </div>
                """.formatted(hrName, companyName);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyCardResponse> getTopCompanies(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }
        Instant now = Instant.now();
        List<Object[]> rows = companyRepository.findTopCompanies(now, PageRequest.of(0, limit));
        return rows.stream()
                .map(row -> CompanyCardResponse.from((Company) row[0], ((Long) row[1]).intValue()))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CompanyCardResponse> getCompanies(String search, int page, int pageSize) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (pageSize < 1) {
            throw new IllegalArgumentException("Page size must be greater than 0");
        }

        String trimmedSearch = (search == null || search.isBlank()) ? null : search.trim();
        Page<Company> result = companyRepository.findApprovedCompanies(trimmedSearch, PageRequest.of(page - 1, pageSize));
        List<Company> companies = result.getContent();

        Map<UUID, Integer> openCounts = countOpenJobsByCompany(companies);
        List<CompanyCardResponse> items = companies.stream()
                .map(c -> CompanyCardResponse.from(c, openCounts.getOrDefault(c.getId(), 0)))
                .toList();

        return new PageResponse<>(items, page, pageSize, result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDetailsResponse getCompanyBySlug(String slug) {
        if (slug == null || slug.isBlank()) {
            throw new IllegalArgumentException("Slug is required");
        }
        Company company = companyRepository.findBySlugAndStatusTrue(slug)
                .orElseThrow(() -> new NoSuchElementException("Company not found"));

        List<CompanyBranch> branches = companyBranchRepository.findByCompanyIdOrderByNameAsc(company.getId());
        return CompanyDetailsResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .websiteUrl(company.getWebsiteUrl())
                .country(company.getCountry())
                .companyType(company.getCompanyType())
                .logoUrl(company.getLogoUrl())
                .coverPhotoUrl(company.getCoverPhotoUrl())
                .overview(company.getOverview())
                .benefits(company.getBenefits())
                .teamPhotoUrls(parseTeamPhotoUrls(company.getTeamPhotoUrls()))
                .teamSize(company.getTeamSize())
                .slug(company.getSlug())
                .companyBranches(branches.stream().map(CompanyBranchResponse::from).toList())
                .build();
    }

    private Map<UUID, Integer> countOpenJobsByCompany(List<Company> companies) {
        if (companies.isEmpty()) {
            return Collections.emptyMap();
        }
        List<UUID> ids = companies.stream().map(Company::getId).toList();
        List<Object[]> rows = entityManager.createQuery(
                        """
                        SELECT j.company.id, COUNT(j.id)
                        FROM Job j
                        WHERE j.company.id IN :ids
                          AND (j.expiredAt IS NULL OR j.expiredAt > :now)
                        GROUP BY j.company.id
                        """,
                        Object[].class)
                .setParameter("ids", ids)
                .setParameter("now", Instant.now())
                .getResultList();

        Map<UUID, Integer> counts = new HashMap<>();
        for (Object[] row : rows) {
            counts.put((UUID) row[0], ((Long) row[1]).intValue());
        }
        return counts;
    }

    private List<String> parseTeamPhotoUrls(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            List<String> urls = objectMapper.readValue(json, new TypeReference<>() {});
            return urls.stream().filter(s -> s != null && !s.isEmpty()).toList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
