package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.CreateBranchRequest;
import id.vn.quocdk.careerhub.dto.request.EditBrandingRequest;
import id.vn.quocdk.careerhub.dto.request.EditGeneralRequest;
import id.vn.quocdk.careerhub.dto.response.BranchDetailResponse;
import id.vn.quocdk.careerhub.dto.response.BranchResponse;
import id.vn.quocdk.careerhub.dto.response.BrandingResponse;
import id.vn.quocdk.careerhub.dto.response.GeneralResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to IHrCompanyUseCase.cs in the old .NET backend.
 */
public interface HrCompanyService {

    List<String> addTeamImages(UUID userId, List<MultipartFile> images);

    void deleteTeamImage(UUID userId, String imageUrl);

    BrandingResponse getBranding(UUID userId);

    void updateBranding(UUID userId, EditBrandingRequest request);

    void updateLogo(UUID userId, MultipartFile logoFile);

    void updateCoverImage(UUID userId, MultipartFile coverImageFile);

    void updateErcFile(UUID userId, MultipartFile ercFile);

    GeneralResponse getGeneralInfo(UUID userId);

    void updateGeneralInfo(UUID userId, EditGeneralRequest request);

    /** Throws {@link java.util.NoSuchElementException} if the company has no branches. */
    List<BranchResponse> getBranchesByUserId(UUID userId);

    List<BranchDetailResponse> getCompanyBranchesByUserId(UUID userId);

    void createBranch(UUID userId, CreateBranchRequest request);

    void updateBranch(UUID userId, UUID branchId, CreateBranchRequest request);

    void deleteBranch(UUID userId, UUID branchId);
}
