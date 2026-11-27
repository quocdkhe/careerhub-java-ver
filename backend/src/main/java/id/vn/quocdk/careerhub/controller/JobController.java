package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.JobCardResponse;
import id.vn.quocdk.careerhub.dto.response.JobDetailsResponse;
import id.vn.quocdk.careerhub.dto.response.JobFilterOptionsResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.UserApplicationResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/jobs")
@Tag(name = "Jobs", description = "Public job search, detail, filter options, and candidate applications")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping("/top")
    @Operation(summary = "Get top open jobs")
    public ResponseEntity<ApiResponse<List<JobCardResponse>>> getTopJobs(
            @RequestParam(name = "limit", defaultValue = "9") int limit) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getTopJobs(limit)));
    }

    @GetMapping("/filter-options")
    @Operation(summary = "Get job filter options (categories, levels, workTypes, locations)")
    public ResponseEntity<ApiResponse<JobFilterOptionsResponse>> getFilterOptions() {
        return ResponseEntity.ok(ApiResponse.success(jobService.getFilterOptions()));
    }

    @GetMapping("/applications/me")
    @SecurityRequirement(name = "cookieAuth")
    @Operation(summary = "List applications of the authenticated candidate")
    public ResponseEntity<ApiResponse<List<UserApplicationResponse>>> getMyApplications(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "status", required = false) String status) {
        return ResponseEntity.ok(ApiResponse.success(
                jobService.getUserApplications(principal.id(), status)));
    }

    @GetMapping
    @Operation(summary = "Search and filter open jobs with pagination")
    public ResponseEntity<ApiResponse<PageResponse<JobDetailsResponse>>> getJobs(
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "location", required = false) String location,
            @RequestParam(name = "companySlug", required = false) String companySlug,
            @RequestParam(name = "categorySlugs", required = false) List<String> categorySlugs,
            @RequestParam(name = "subcategorySlugs", required = false) List<String> subcategorySlugs,
            @RequestParam(name = "levelSlugs", required = false) List<String> levelSlugs,
            @RequestParam(name = "workTypes", required = false) List<String> workTypes,
            @RequestParam(name = "salaryMin", required = false) BigDecimal salaryMin,
            @RequestParam(name = "salaryMax", required = false) BigDecimal salaryMax,
            @RequestParam(name = "negotiable", required = false) Boolean negotiable,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "5") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobs(
                search, location, companySlug,
                categorySlugs, subcategorySlugs, levelSlugs, workTypes,
                salaryMin, salaryMax, negotiable,
                page, pageSize)));
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get job details by slug")
    public ResponseEntity<ApiResponse<JobDetailsResponse>> getJobBySlug(@PathVariable("slug") String slug) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobBySlug(slug)));
    }

    @GetMapping("/{jobId}/suggestions")
    @Operation(summary = "Get suggested similar jobs")
    public ResponseEntity<ApiResponse<List<JobCardResponse>>> getJobSuggestions(
            @PathVariable("jobId") UUID jobId,
            @RequestParam(name = "limit", defaultValue = "9") int limit) {
        return ResponseEntity.ok(ApiResponse.success(jobService.getJobSuggestions(jobId, limit)));
    }
}
