package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.constant.FeedbackStatus;
import id.vn.quocdk.careerhub.constant.FeedbackTopic;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.FeedbackResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.service.AdminFeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/feedbacks")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "Admin Feedback", description = "Admin-only: list and mark feedbacks as seen")
public class AdminFeedbackController {

    private final AdminFeedbackService adminFeedbackService;

    public AdminFeedbackController(AdminFeedbackService adminFeedbackService) {
        this.adminFeedbackService = adminFeedbackService;
    }

    @GetMapping
    @Operation(summary = "List feedbacks with optional topic/status filters")
    public ResponseEntity<ApiResponse<PageResponse<FeedbackResponse>>> getFeedbacks(
            @RequestParam(name = "topic", required = false) FeedbackTopic topic,
            @RequestParam(name = "status", required = false) FeedbackStatus status,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "limit", defaultValue = "10") int limit) {
        return ResponseEntity.ok(ApiResponse.success(
                adminFeedbackService.getFeedbacks(page, limit, topic, status)));
    }

    @PatchMapping("/{id}/seen")
    @Operation(summary = "Mark a feedback as seen")
    public ResponseEntity<ApiResponse<Object>> markAsSeen(@PathVariable("id") UUID id) {
        adminFeedbackService.markFeedbackAsSeen(id);
        return ResponseEntity.ok(ApiResponse.success(null));
    }
}
