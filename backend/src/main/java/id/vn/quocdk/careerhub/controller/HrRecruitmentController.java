package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.ApplicationDetailResponse;
import id.vn.quocdk.careerhub.dto.response.CandidateResponse;
import id.vn.quocdk.careerhub.dto.response.JobItemResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.HrRecruitmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/hr")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "HR Recruitment", description = "HR-only: job application summaries, candidates list, application detail")
public class HrRecruitmentController {

    private final HrRecruitmentService hrRecruitmentService;

    public HrRecruitmentController(HrRecruitmentService hrRecruitmentService) {
        this.hrRecruitmentService = hrRecruitmentService;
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
}
