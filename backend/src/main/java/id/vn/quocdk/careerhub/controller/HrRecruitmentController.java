package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.UpdateApplicationStatusRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.ApplicationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CandidateResponse;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse;
import id.vn.quocdk.careerhub.dto.response.JobItemResponse;
import id.vn.quocdk.careerhub.dto.response.NarrativeResultResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.HrDashboardService;
import id.vn.quocdk.careerhub.service.HrRecruitmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/hr")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "HR Recruitment", description = "HR-only: job application summaries, candidates list, application detail")
public class HrRecruitmentController {

    private final HrRecruitmentService hrRecruitmentService;
    private final HrDashboardService hrDashboardService;

    public HrRecruitmentController(
            HrRecruitmentService hrRecruitmentService,
            HrDashboardService hrDashboardService) {
        this.hrRecruitmentService = hrRecruitmentService;
        this.hrDashboardService = hrDashboardService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get HR recruitment dashboard metrics")
    public ResponseEntity<ApiResponse<HrDashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "from", required = false) String from,
            @RequestParam(name = "to", required = false) String to,
            @RequestParam(name = "jobId", required = false) UUID jobId) {
        return ResponseEntity.ok(ApiResponse.success(
                hrDashboardService.getDashboard(principal.id(), from, to, jobId)));
    }

    @GetMapping("/jobs/application-summary")
    @Operation(summary = "List HR company jobs with application counts and score weights")
    public ResponseEntity<ApiResponse<PageResponse<JobItemResponse>>> getJobs(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "status", required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(
                hrRecruitmentService.getJobs(principal.id(), search, status, page, pageSize)));
    }

    @GetMapping("/jobs/{jobId}/candidates")
    @Operation(summary = "List candidate applications for a job")
    public ResponseEntity<ApiResponse<PageResponse<CandidateResponse>>> getCandidates(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("jobId") UUID jobId,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize,
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "sortByScore", required = false) String sortByScore) {
        return ResponseEntity.ok(ApiResponse.success(
                hrRecruitmentService.getCandidates(principal.id(), jobId, status, page, pageSize, sortByScore)));
    }

    @GetMapping("/applications/{applicationId}")
    @Operation(summary = "Get application detail")
    public ResponseEntity<ApiResponse<ApplicationDetailResponse>> getApplicationDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("applicationId") UUID applicationId) {
        return ResponseEntity.ok(ApiResponse.success(
                hrRecruitmentService.getApplicationDetail(principal.id(), applicationId)));
    }

    @PostMapping("/applications/{applicationId}/narrative")
    @Operation(summary = "Generate qualitative AI narrative for an application")
    public ResponseEntity<ApiResponse<NarrativeResultResponse>> generateNarrative(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("applicationId") UUID applicationId) {
        NarrativeResultResponse result = hrRecruitmentService.generateNarrative(principal.id(), applicationId);
        return ResponseEntity.ok(new ApiResponse<>(true, 200, "Tạo gợi ý từ AI thành công", null, result));
    }

    @PostMapping("/applications/{applicationId}/status")
    @Operation(summary = "Update application status")
    public ResponseEntity<ApiResponse<Object>> updateApplicationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("applicationId") UUID applicationId,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        hrRecruitmentService.updateApplicationStatus(principal.id(), applicationId, request.getStatus());
        return ResponseEntity.ok(ApiResponse.message("Cập nhật trạng thái đơn ứng tuyển thành công"));
    }
}
