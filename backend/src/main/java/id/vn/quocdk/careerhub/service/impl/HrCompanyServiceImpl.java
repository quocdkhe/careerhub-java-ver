package id.vn.quocdk.careerhub.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import id.vn.quocdk.careerhub.dto.request.CreateBranchRequest;
import id.vn.quocdk.careerhub.dto.request.EditBrandingRequest;
import id.vn.quocdk.careerhub.dto.request.EditGeneralRequest;
import id.vn.quocdk.careerhub.dto.response.BranchDetailResponse;
import id.vn.quocdk.careerhub.dto.response.BranchResponse;
import id.vn.quocdk.careerhub.dto.response.BrandingResponse;
import id.vn.quocdk.careerhub.dto.response.GeneralResponse;
import id.vn.quocdk.careerhub.entity.Company;
import id.vn.quocdk.careerhub.entity.CompanyBranch;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.CompanyBranchRepository;
import id.vn.quocdk.careerhub.repository.CompanyRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.FileService;
import id.vn.quocdk.careerhub.service.HrCompanyService;
import id.vn.quocdk.careerhub.util.SlugGenerator;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to HrCompanyUseCase.cs in the old .NET backend. HrCompanyRepository.cs's
 * dedicated update methods (e.g. UpdateLogoAsync, UpdateBrandingAsync) are folded into
 * plain entity mutation + save here, matching how the rest of this Java backend's
 * services talk to Spring Data repositories directly rather than through a bespoke
 * repository-per-use-case layer.
 */
@Service
public class HrCompanyServiceImpl implements HrCompanyService {

    /** Not injected as a bean — Spring Boot 4 also auto-configures a Jackson 3
     * {@code tools.jackson.databind.ObjectMapper}, and autowiring the classic Jackson 2
     * type by parameter fails to resolve (see JwtAuthenticationEntryPoint's sibling note
     * in SecurityConfig history). A private instance avoids that ambiguity entirely for
     * this single List&lt;String&gt; (de)serialization use. */
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final TypeReference<List<String>> STRING_LIST = new TypeReference<>() {
    };

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CompanyBranchRepository companyBranchRepository;
    private final FileService fileService;

    public HrCompanyServiceImpl(
            UserRepository userRepository,
            CompanyRepository companyRepository,
            CompanyBranchRepository companyBranchRepository,
            FileService fileService) {
        this.userRepository = userRepository;
        this.companyRepository = companyRepository;
        this.companyBranchRepository = companyBranchRepository;
        this.fileService = fileService;
    }

    @Override
    @Transactional
    public List<String> addTeamImages(UUID userId, List<MultipartFile> images) {
        if (images == null || images.isEmpty()) {
            throw new IllegalArgumentException("Không có ảnh nào được gửi lên.");
        }
        if (images.size() > 5) {
            throw new IllegalArgumentException("Chỉ được upload tối đa 5 ảnh cùng lúc.");
        }

        Company company = findCompanyForUser(userId);

        List<String> newUploadedUrls = fileService.uploadMultipleFiles(images);
        if (newUploadedUrls.isEmpty()) {
            throw new IllegalStateException("Upload ảnh thất bại.");
        }

        List<String> currentUrls = readTeamPhotoUrls(company);
        currentUrls.addAll(newUploadedUrls);
        company.setTeamPhotoUrls(writeTeamPhotoUrls(currentUrls));
        companyRepository.save(company);

        return newUploadedUrls;
    }

    @Override
    @Transactional
    public void deleteTeamImage(UUID userId, String imageUrl) {
        Company company = findCompanyForUser(userId);

        List<String> currentUrls = readTeamPhotoUrls(company);
        currentUrls.remove(imageUrl);
        company.setTeamPhotoUrls(writeTeamPhotoUrls(currentUrls));
        companyRepository.save(company);

        fileService.deleteFile(imageUrl);
    }

    @Override
    @Transactional(readOnly = true)
    public BrandingResponse getBranding(UUID userId) {
        Company company = findCompanyForUser(userId);
        return BrandingResponse.builder()
                .overview(company.getOverview())
                .benefits(company.getBenefits())
                .teamPhotoUrls(readTeamPhotoUrls(company))
                .build();
    }

    @Override
    @Transactional
    public void updateBranding(UUID userId, EditBrandingRequest request) {
        Company company = findCompanyForUser(userId);
        company.setOverview(request.getOverview());
        company.setBenefits(request.getBenefits());
        companyRepository.save(company);
    }

    @Override
    @Transactional
    public void updateLogo(UUID userId, MultipartFile logoFile) {
        Company company = findCompanyForUser(userId);

        String newLogoUrl = fileService.uploadFile(logoFile);
        if (!StringUtils.hasText(newLogoUrl)) {
            throw new IllegalStateException("Upload logo failed.");
        }

        if (StringUtils.hasText(company.getLogoUrl())) {
            fileService.deleteFile(company.getLogoUrl());
        }

        company.setLogoUrl(newLogoUrl);
        companyRepository.save(company);
    }

    @Override
    @Transactional
    public void updateCoverImage(UUID userId, MultipartFile coverImageFile) {
        Company company = findCompanyForUser(userId);

        String newCoverImageUrl = fileService.uploadFile(coverImageFile);
        if (!StringUtils.hasText(newCoverImageUrl)) {
            throw new IllegalStateException("Upload ảnh thất bại.");
        }

        if (StringUtils.hasText(company.getCoverPhotoUrl())) {
            fileService.deleteFile(company.getCoverPhotoUrl());
        }

        company.setCoverPhotoUrl(newCoverImageUrl);
        companyRepository.save(company);
    }

    @Override
    @Transactional
    public void updateErcFile(UUID userId, MultipartFile ercFile) {
        Company company = findCompanyForUser(userId);

        String newErcFileUrl = fileService.uploadFile(ercFile);
        if (!StringUtils.hasText(newErcFileUrl)) {
            throw new IllegalStateException("Upload giấy đăng kí chứng nhận doanh nghiệp thất bại.");
        }

        if (StringUtils.hasText(company.getErcFileUrl())) {
            fileService.deleteFile(company.getErcFileUrl());
        }

        company.setErcFileUrl(newErcFileUrl);
        companyRepository.save(company);
    }

    @Override
    @Transactional(readOnly = true)
    public GeneralResponse getGeneralInfo(UUID userId) {
        Company company = findCompanyForUser(userId);
        return GeneralResponse.builder()
                .name(company.getName())
                .teamSize(company.getTeamSize())
                .websiteUrl(company.getWebsiteUrl())
                .country(company.getCountry())
                .companyType(company.getCompanyType())
                .logoUrl(company.getLogoUrl())
                .coverUrl(company.getCoverPhotoUrl())
                .ercFileUrl(company.getErcFileUrl())
                .build();
    }

    @Override
    @Transactional
    public void updateGeneralInfo(UUID userId, EditGeneralRequest request) {
        Company company = findCompanyForUser(userId);
        company.setName(request.getName());
        company.setCountry(request.getCountry());
        company.setWebsiteUrl(request.getWebsiteUrl());
        company.setCompanyType(request.getCompanyType());
        company.setTeamSize(request.getTeamSize());
        companyRepository.save(company);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BranchResponse> getBranchesByUserId(UUID userId) {
        Company company = findCompanyForUser(userId);
        List<CompanyBranch> branches = companyBranchRepository.findByCompanyIdOrderByNameAsc(company.getId());
        if (branches.isEmpty()) {
            throw new NoSuchElementException("Branches not found");
        }
        return branches.stream().map(BranchResponse::from).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<BranchDetailResponse> getCompanyBranchesByUserId(UUID userId) {
        Company company = findCompanyForUser(userId);
        return companyBranchRepository.findByCompanyIdOrderByNameAsc(company.getId()).stream()
                .map(BranchDetailResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public void createBranch(UUID userId, CreateBranchRequest request) {
        Company company = findCompanyForUser(userId);

        CompanyBranch branch = CompanyBranch.builder()
                .company(company)
                .name(request.getName().trim())
                .address(request.getAddress().trim())
                .city(request.getCity().trim())
                .citySlug(SlugGenerator.generateSlug(request.getCity().trim()))
                .build();
        companyBranchRepository.save(branch);
    }

    @Override
    @Transactional
    public void updateBranch(UUID userId, UUID branchId, CreateBranchRequest request) {
        Company company = findCompanyForUser(userId);

        CompanyBranch branch = companyBranchRepository.findByIdAndCompanyId(branchId, company.getId())
                .orElseThrow(() -> new NoSuchElementException("Branch not found"));

        branch.setName(request.getName().trim());
        branch.setAddress(request.getAddress().trim());
        branch.setCity(request.getCity().trim());
        branch.setCitySlug(SlugGenerator.generateSlug(request.getCity().trim()));
        companyBranchRepository.save(branch);
    }

    @Override
    @Transactional
    public void deleteBranch(UUID userId, UUID branchId) {
        Company company = findCompanyForUser(userId);

        CompanyBranch branch = companyBranchRepository.findByIdAndCompanyId(branchId, company.getId())
                .orElseThrow(() -> new NoSuchElementException("Chi nhánh không tìm thấy"));

        // TODO: the old .NET backend also blocks deletion when jobs are posted at this
        // branch (HrCompanyRepository.DeleteBranchAsync) — re-add that check once Job is
        // ported to this backend.
        companyBranchRepository.delete(branch);
    }

    private Company findCompanyForUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        Company company = user.getCompany();
        if (company == null) {
            throw new IllegalStateException("User is not assigned to a company");
        }
        return company;
    }

    private static List<String> readTeamPhotoUrls(Company company) {
        if (!StringUtils.hasText(company.getTeamPhotoUrls())) {
            return new ArrayList<>();
        }
        try {
            return new ArrayList<>(OBJECT_MAPPER.readValue(company.getTeamPhotoUrls(), STRING_LIST));
        } catch (Exception ex) {
            return new ArrayList<>();
        }
    }

    private static String writeTeamPhotoUrls(List<String> urls) {
        try {
            return OBJECT_MAPPER.writeValueAsString(urls);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to serialize team photo URLs", ex);
        }
    }
}
