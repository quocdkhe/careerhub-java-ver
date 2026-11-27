package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.constant.JobStatus;
import id.vn.quocdk.careerhub.dto.request.CreateJobRequest;
import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.HrJobOptionResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailResponse;
import id.vn.quocdk.careerhub.dto.response.JobPostingResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.ScoreWeightsUpdateResultResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.HrJobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/hr/jobs")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "HR Jobs", description = "HR-only: job posting CRUD, close, and score weights")
public class HrJobController {

    private final HrJobService hrJobService;

    public HrJobController(HrJobService hrJobService) {
        this.hrJobService = hrJobService;
    }

    @GetMapping
    @Operation(summary = "List HR company jobs with search, status filter, and pagination")
    public ResponseEntity<ApiResponse<PageResponse<JobPostingResponse>>> getJobs(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "status", required = false) JobStatus status,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(
                hrJobService.getJobs(principal.id(), search, status, page, pageSize)));
    }

    @GetMapping("/options")
    @Operation(summary = "List job options (id + title) for HR dashboard filter dropdown")
    public ResponseEntity<ApiResponse<List<HrJobOptionResponse>>> getJobOptions(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(hrJobService.getJobOptions(principal.id())));
    }

    @PostMapping
    @Operation(summary = "Create a new job posting")
    public ResponseEntity<ApiResponse<Object>> createJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CreateJobRequest request) {
        UUID jobId = hrJobService.createJob(principal.id(), request);
        ApiResponse<Object> response = new ApiResponse<>(true, 201, "Tạo tin tuyển dụng thành công", null, null);
        return ResponseEntity.created(URI.create("/api/v1/hr/jobs/" + jobId)).body(response);
    }

    @PutMapping("/{uid}")
    @Operation(summary = "Update an existing job posting")
    public ResponseEntity<ApiResponse<Object>> updateJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("uid") UUID uid,
            @RequestBody CreateJobRequest request) {
        hrJobService.updateJob(principal.id(), uid, request);
        return ResponseEntity.ok(ApiResponse.message("Cập nhật tin tuyển dụng thành công"));
    }

    @PatchMapping("/{uid}/close")
    @Operation(summary = "Close a job posting")
    public ResponseEntity<ApiResponse<Object>> closeJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("uid") UUID uid) {
        hrJobService.closeJob(principal.id(), uid);
        return ResponseEntity.ok(ApiResponse.message("Đóng tin tuyển dụng thành công"));
    }

    @PatchMapping("/{uid}/score-weights")
    @Operation(summary = "Update AI scoring weights for a job")
    public ResponseEntity<ApiResponse<ScoreWeightsUpdateResultResponse>> updateScoreWeights(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("uid") UUID uid,
            @RequestBody ScoreWeightsDto request) {
        ScoreWeightsUpdateResultResponse result = hrJobService.updateScoreWeights(principal.id(), uid, request);
        String msg = result.getFailedCount() > 0
                ? String.format(
                        "Cập nhật trọng số thành công. Đã tính lại điểm cho %d/%d ứng viên, %d ứng viên lỗi",
                        result.getRescoredCount(), result.getTotalCandidates(), result.getFailedCount())
                : String.format(
                        "Cập nhật trọng số thành công. Đã tính lại điểm cho %d/%d ứng viên",
                        result.getRescoredCount(), result.getTotalCandidates());
        return ResponseEntity.ok(new ApiResponse<>(true, 200, msg, null, result));
    }

    @GetMapping("/{uid}")
    @Operation(summary = "Get job detail for editing")
    public ResponseEntity<ApiResponse<JobDetailResponse>> getJobDetail(@PathVariable("uid") UUID uid) {
        return ResponseEntity.ok(ApiResponse.success(hrJobService.getJobDetailsById(uid)));
    }
}
