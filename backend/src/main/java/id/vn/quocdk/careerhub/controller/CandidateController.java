package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.ApplyJobRequest;
import id.vn.quocdk.careerhub.dto.request.SendMessageRequest;
import id.vn.quocdk.careerhub.dto.request.UpdateResumeStatusRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.ApplicationResultResponse;
import id.vn.quocdk.careerhub.dto.response.ConversationSummaryResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingCompaniesLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingJobsLikedStatusResponse;
import id.vn.quocdk.careerhub.dto.response.FollowingToggleResultResponse;
import id.vn.quocdk.careerhub.dto.response.JobApplicationStatusResponse;
import id.vn.quocdk.careerhub.dto.response.LikedJobResponse;
import id.vn.quocdk.careerhub.dto.response.MessageResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.dto.response.ResumeResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.CandidateService;
import id.vn.quocdk.careerhub.service.ChatService;
import id.vn.quocdk.careerhub.service.FollowingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/candidate")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "Candidate", description = "Candidate-only: resumes, application status/withdraw, following")
public class CandidateController {

    private final CandidateService candidateService;
    private final FollowingService followingService;
    private final ChatService chatService;

    public CandidateController(
            CandidateService candidateService,
            FollowingService followingService,
            ChatService chatService) {
        this.candidateService = candidateService;
        this.followingService = followingService;
        this.chatService = chatService;
    }

    @GetMapping("/resumes")
    @Operation(summary = "List all resumes of the authenticated candidate")
    public ResponseEntity<ApiResponse<List<ResumeResponse>>> getResumes(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(candidateService.getResumes(principal.id())));
    }

    @PostMapping(value = "/resumes", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a resume PDF")
    public ResponseEntity<ApiResponse<ResumeResponse>> uploadResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("file") MultipartFile file) {
        return ResponseEntity.ok(ApiResponse.success(candidateService.uploadResume(principal.id(), file)));
    }

    @PatchMapping("/resumes/{resumeId}/status")
    @Operation(summary = "Update looking-for-job (isPublic) status of a resume")
    public ResponseEntity<ApiResponse<ResumeResponse>> toggleStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId,
            @RequestBody UpdateResumeStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                candidateService.toggleLookingForJobStatus(principal.id(), resumeId, request.isLookingForJob())));
    }

    @PatchMapping("/resumes/{resumeId}/public")
    @Operation(summary = "Toggle public status of a resume")
    public ResponseEntity<ApiResponse<ResumeResponse>> updateResumePublicStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId) {
        return ResponseEntity.ok(ApiResponse.success(
                candidateService.updateResumePublicStatus(principal.id(), resumeId)));
    }

    @DeleteMapping("/resumes/{resumeId}")
    @Operation(summary = "Delete a resume")
    public ResponseEntity<ApiResponse<Object>> deleteResume(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("resumeId") UUID resumeId) {
        candidateService.deleteResume(principal.id(), resumeId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @PostMapping("/applications")
    @Operation(summary = "Apply for a job with a resume")
    public ResponseEntity<ApiResponse<ApplicationResultResponse>> applyJob(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ApplyJobRequest request) {
        return ResponseEntity.ok(ApiResponse.success(candidateService.applyJob(principal.id(), request)));
    }

    @GetMapping("/applications/{jobId}/status")
    @Operation(summary = "Check application status for a job")
    public ResponseEntity<ApiResponse<JobApplicationStatusResponse>> getApplicationStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("jobId") UUID jobId) {
        return ResponseEntity.ok(ApiResponse.success(
                candidateService.getApplicationStatus(principal.id(), jobId)));
    }

    @DeleteMapping("/applications/{applicationId}")
    @Operation(summary = "Withdraw a pending application")
    public ResponseEntity<ApiResponse<Object>> withdrawApplication(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("applicationId") UUID applicationId) {
        candidateService.withdrawApplication(principal.id(), applicationId);
        return ResponseEntity.ok(ApiResponse.message("Rút đơn ứng tuyển thành công"));
    }

    @PostMapping("/following/jobs/{jobId}")
    @Operation(summary = "Toggle like/bookmark on a job")
    public ResponseEntity<ApiResponse<FollowingToggleResultResponse>> toggleJobLike(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("jobId") UUID jobId) {
        return ResponseEntity.ok(ApiResponse.success(
                followingService.toggleJobLike(principal.id(), jobId)));
    }

    @GetMapping("/following/jobs/liked-status")
    @Operation(summary = "Get liked status for a list of job IDs")
    public ResponseEntity<ApiResponse<FollowingJobsLikedStatusResponse>> getLikedJobStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "jobIds", required = false) List<UUID> jobIds) {
        return ResponseEntity.ok(ApiResponse.success(
                followingService.getLikedJobStatus(principal.id(), jobIds)));
    }

    @PostMapping("/following/companies/{companyId}")
    @Operation(summary = "Toggle follow on a company")
    public ResponseEntity<ApiResponse<FollowingToggleResultResponse>> toggleCompanyLike(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("companyId") UUID companyId) {
        return ResponseEntity.ok(ApiResponse.success(
                followingService.toggleCompanyLike(principal.id(), companyId)));
    }

    @GetMapping("/following/companies/liked-status")
    @Operation(summary = "Get liked status for a list of company IDs")
    public ResponseEntity<ApiResponse<FollowingCompaniesLikedStatusResponse>> getLikedCompanyStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "companyIds", required = false) List<UUID> companyIds) {
        return ResponseEntity.ok(ApiResponse.success(
                followingService.getLikedCompanyStatus(principal.id(), companyIds)));
    }

    @GetMapping("/following/jobs")
    @Operation(summary = "List all liked jobs of the authenticated candidate")
    public ResponseEntity<ApiResponse<List<LikedJobResponse>>> getLikedJobs(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(
                followingService.getLikedJobs(principal.id())));
    }

    @PostMapping("/applications/{applicationId}/conversation")
    @Operation(summary = "Start or get conversation for an application")
    public ResponseEntity<ApiResponse<ConversationSummaryResponse>> startConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("applicationId") UUID applicationId) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.startConversation(principal.id(), applicationId)));
    }

    @GetMapping("/conversations")
    @Operation(summary = "List candidate conversations")
    public ResponseEntity<ApiResponse<PageResponse<ConversationSummaryResponse>>> getConversations(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.getConversationsForCandidate(principal.id(), search, page, pageSize)));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    @Operation(summary = "List messages in a conversation")
    public ResponseEntity<ApiResponse<PageResponse<MessageResponse>>> getMessages(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("conversationId") UUID conversationId,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "20") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.getMessages(principal.id(), conversationId, page, pageSize)));
    }

    @PostMapping("/conversations/{conversationId}/messages")
    @Operation(summary = "Send a message in a conversation")
    public ResponseEntity<ApiResponse<MessageResponse>> sendMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("conversationId") UUID conversationId,
            @Valid @RequestBody SendMessageRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.sendMessage(principal.id(), conversationId, request.getContent())));
    }

    @PostMapping("/conversations/{conversationId}/read")
    @Operation(summary = "Mark a conversation as read")
    public ResponseEntity<ApiResponse<Object>> markAsRead(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable("conversationId") UUID conversationId) {
        chatService.markAsRead(principal.id(), conversationId);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    @GetMapping("/conversations/unread-count")
    @Operation(summary = "Get unread message count for candidate")
    public ResponseEntity<ApiResponse<Integer>> getUnreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getUnreadMessageCount(principal.id())));
    }
}
