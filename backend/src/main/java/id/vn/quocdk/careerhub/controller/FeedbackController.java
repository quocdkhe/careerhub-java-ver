package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.CreateFeedbackRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.FeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/feedbacks")
@Tag(name = "Feedback", description = "Public/authenticated user feedback submission")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping
    @Operation(summary = "Submit feedback")
    public ResponseEntity<ApiResponse<Object>> createFeedback(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateFeedbackRequest request) {
        UUID userId = principal != null ? principal.id() : null;
        feedbackService.createFeedback(userId, request);
        return ResponseEntity.ok(ApiResponse.message("Gửi phản hồi thành công. Cảm ơn góp ý của bạn!"));
    }
}
