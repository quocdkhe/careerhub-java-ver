package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.CreateBranchRequest;
import id.vn.quocdk.careerhub.dto.request.EditBrandingRequest;
import id.vn.quocdk.careerhub.dto.request.EditGeneralRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.BranchDetailResponse;
import id.vn.quocdk.careerhub.dto.response.BranchResponse;
import id.vn.quocdk.careerhub.dto.response.BrandingResponse;
import id.vn.quocdk.careerhub.dto.response.GeneralResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.HrCompanyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * Equivalent to HrCompanyController.cs (HRCompanyController) in the old .NET backend.
 * HR-only — enforced in SecurityConfig ("/api/v1/hr/company/**" requires ROLE_HR),
 * matching the class-level [Authorize(Roles = "HR")] on the old controller.
 */
@RestController
@RequestMapping("/api/v1/hr/company")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "HR Company", description = "HR self-service: branding, general info, logo/cover/ERC, branches")
public class HrCompanyController {

    private final HrCompanyService hrCompanyService;

    public HrCompanyController(HrCompanyService hrCompanyService) {
        this.hrCompanyService = hrCompanyService;
    }

    @PostMapping("/branding/team-images")
    @Operation(summary = "Upload up to 5 team photos, appended to the existing set")
    public ResponseEntity<ApiResponse<List<String>>> addTeamImages(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("images") List<MultipartFile> images) {
        List<String> uploadedUrls = hrCompanyService.addTeamImages(principal.id(), images);
        return ResponseEntity.ok(new ApiResponse<>(true, 200, "Tải ảnh đội ngũ thành công", null, uploadedUrls));
    }

    @DeleteMapping("/branding/team-images")
    @Operation(summary = "Delete one team photo by its URL")
    public ResponseEntity<ApiResponse<Object>> deleteTeamImage(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("imageUrl") String imageUrl) {
        hrCompanyService.deleteTeamImage(principal.id(), imageUrl);
        return ResponseEntity.ok(ApiResponse.message("Xóa ảnh thành công"));
    }

    @GetMapping("/branding")
    @Operation(summary = "Get the company's branding info (overview/benefits/team photos)")
    public ResponseEntity<ApiResponse<BrandingResponse>> getBranding(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(hrCompanyService.getBranding(principal.id())));
    }

    @PutMapping("/branding")
    @Operation(summary = "Update the company's overview/benefits text")
    public ResponseEntity<ApiResponse<Object>> updateBranding(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody EditBrandingRequest request) {
        hrCompanyService.updateBranding(principal.id(), request);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật thông tin thương hiệu thành công"));
    }

    @PutMapping("/logo")
    @Operation(summary = "Replace the company logo")
    public ResponseEntity<ApiResponse<String>> updateLogo(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("logoFile") MultipartFile logoFile) {
        hrCompanyService.updateLogo(principal.id(), logoFile);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật logo thành công"));
    }

    @PutMapping("/cover-image")
    @Operation(summary = "Replace the company cover image")
    public ResponseEntity<ApiResponse<String>> updateCoverImage(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("coverImageFile") MultipartFile coverImageFile) {
        hrCompanyService.updateCoverImage(principal.id(), coverImageFile);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật ảnh bìa thành công"));
    }

    @PutMapping("/erc")
    @Operation(summary = "Replace the business registration certificate (ERC) file")
    public ResponseEntity<ApiResponse<String>> updateErcFile(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("ercFile") MultipartFile ercFile) {
        hrCompanyService.updateErcFile(principal.id(), ercFile);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật giấy đăng kí chứng nhận doanh nghiệp thành công"));
    }

    @PutMapping("/general")
    @Operation(summary = "Update the company's general info")
    public ResponseEntity<ApiResponse<Object>> updateGeneralInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody EditGeneralRequest request) {
        hrCompanyService.updateGeneralInfo(principal.id(), request);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật thông tin chung thành công"));
    }

    @GetMapping("/general")
    @Operation(summary = "Get the company's general info")
    public ResponseEntity<ApiResponse<GeneralResponse>> getGeneralInfo(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(hrCompanyService.getGeneralInfo(principal.id())));
    }

    @GetMapping({"/branch/getbyUid", "/branch/getbyUId"})
    @Operation(summary = "List branches (id + name only); 404s if the company has none")
    public ResponseEntity<ApiResponse<List<BranchResponse>>> getBranchesByUserId(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(hrCompanyService.getBranchesByUserId(principal.id())));
    }

    @GetMapping("/branches")
    @Operation(summary = "List branches with full detail (empty list if none)")
    public ResponseEntity<ApiResponse<List<BranchDetailResponse>>> getBranches(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(hrCompanyService.getCompanyBranchesByUserId(principal.id())));
    }

    @PostMapping("/branch")
    @Operation(summary = "Create a branch")
    public ResponseEntity<ApiResponse<Object>> createBranch(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateBranchRequest request) {
        hrCompanyService.createBranch(principal.id(), request);
        return ResponseEntity.ok(ApiResponse.message("Tạo chi nhánh thành công"));
    }

    @PutMapping("/branch/{id}")
    @Operation(summary = "Update a branch")
    public ResponseEntity<ApiResponse<Object>> updateBranch(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("id") UUID id,
            @Valid @RequestBody CreateBranchRequest request) {
        hrCompanyService.updateBranch(principal.id(), id, request);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật chi nhánh thành công"));
    }

    @DeleteMapping("/branch/{id}")
    @Operation(summary = "Delete a branch")
    public ResponseEntity<ApiResponse<Object>> deleteBranch(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("id") UUID id) {
        hrCompanyService.deleteBranch(principal.id(), id);
        return ResponseEntity.ok(ApiResponse.message("Xóa chi nhánh thành công"));
    }
}
