package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.RegisterHrCompanyRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyRegistrationResponse;
import id.vn.quocdk.careerhub.dto.response.CompanyTaxCodeInfoResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.service.AdminCompanyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Equivalent to AdminController.cs in the old .NET backend. Admin-only — enforced in
 * SecurityConfig ("/api/v1/admin/**" requires ROLE_ADMIN), matching the class-level
 * [Authorize(Roles = "Admin")] on the old controller.
 */
@RestController
@RequestMapping("/api/v1/admin")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "Admin", description = "Admin-only: company registration review, tax-code lookup")
public class AdminController {

    private final AdminCompanyService adminCompanyService;

    public AdminController(AdminCompanyService adminCompanyService) {
        this.adminCompanyService = adminCompanyService;
    }

    @GetMapping("/company-registrations")
    @Operation(summary = "List HR company registrations, optionally filtered by status (pending/approved)")
    public ResponseEntity<ApiResponse<PageResponse<CompanyRegistrationResponse>>> getCompanyRegistrations(
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "limit", defaultValue = "10") int limit,
            @RequestParam(name = "status", required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(
                adminCompanyService.getCompanyRegistrations(page, limit, status)));
    }

    @GetMapping("/company-registrations/{uid}")
    @Operation(summary = "Get a single company registration's full detail")
    public ResponseEntity<ApiResponse<CompanyRegistrationDetailResponse>> getCompanyRegistration(
            @PathVariable("uid") UUID uid) {
        return ResponseEntity.ok(ApiResponse.success(adminCompanyService.getCompanyRegistration(uid)));
    }

    @PatchMapping("/company-registrations/{uid}/approve")
    @Operation(summary = "Approve a pending company registration")
    public ResponseEntity<ApiResponse<Object>> approveCompanyRegistration(@PathVariable("uid") UUID uid) {
        adminCompanyService.approveCompanyRegistration(uid);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/companies")
    @Operation(summary = "Directly create a pre-approved HR user + company")
    public ResponseEntity<ApiResponse<Object>> createCompany(@Valid @RequestBody RegisterHrCompanyRequest request) {
        adminCompanyService.createCompany(request);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @GetMapping("/check-tax-code")
    @Operation(summary = "Look up a business by tax code via VietQR")
    public ResponseEntity<ApiResponse<CompanyTaxCodeInfoResponse>> checkTaxCode(@RequestParam("taxCode") String taxCode) {
        return ResponseEntity.ok(ApiResponse.success(adminCompanyService.checkTaxCode(taxCode)));
    }
}
