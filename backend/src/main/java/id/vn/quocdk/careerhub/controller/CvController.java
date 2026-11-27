package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.SaveCvRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.CvResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.CvService;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/candidate/cvs")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "Candidate CV Builder", description = "Candidate-only: CRUD for structured CVs")
public class CvController {

    private final CvService cvService;

    public CvController(CvService cvService) {
        this.cvService = cvService;
    }

    @GetMapping
    @Operation(summary = "List all CVs of the authenticated candidate")
    public ResponseEntity<ApiResponse<List<CvResponse>>> getCvs(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(cvService.getCvs(principal.id())));
    }

    @GetMapping("/{cvId}")
    @Operation(summary = "Get a CV by ID")
    public ResponseEntity<ApiResponse<CvResponse>> getCvById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("cvId") UUID cvId) {
        return ResponseEntity.ok(ApiResponse.success(cvService.getCvById(principal.id(), cvId)));
    }

    @PostMapping
    @Operation(summary = "Create a new CV")
    public ResponseEntity<ApiResponse<CvResponse>> createCv(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SaveCvRequest request) {
        return ResponseEntity.ok(ApiResponse.success(cvService.createCv(principal.id(), request)));
    }

    @PutMapping("/{cvId}")
    @Operation(summary = "Update an existing CV")
    public ResponseEntity<ApiResponse<CvResponse>> updateCv(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("cvId") UUID cvId,
            @Valid @RequestBody SaveCvRequest request) {
        return ResponseEntity.ok(ApiResponse.success(cvService.updateCv(principal.id(), cvId, request)));
    }

    @DeleteMapping("/{cvId}")
    @Operation(summary = "Delete a CV")
    public ResponseEntity<ApiResponse<Object>> deleteCv(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("cvId") UUID cvId) {
        cvService.deleteCv(principal.id(), cvId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
