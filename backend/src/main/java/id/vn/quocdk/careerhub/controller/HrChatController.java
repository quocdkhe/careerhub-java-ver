package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.SendMessageRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.dto.response.ConversationSummaryResponse;
import id.vn.quocdk.careerhub.dto.response.MessageResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.security.UserPrincipal;
import id.vn.quocdk.careerhub.service.ChatService;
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
@Tag(name = "HR Chat", description = "HR-only: conversations and messaging")
public class HrChatController {

    private final ChatService chatService;

    public HrChatController(ChatService chatService) {
        this.chatService = chatService;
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
    @Operation(summary = "List HR company conversations")
    public ResponseEntity<ApiResponse<PageResponse<ConversationSummaryResponse>>> getConversations(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(name = "search", required = false) String search,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "pageSize", defaultValue = "10") int pageSize) {
        return ResponseEntity.ok(ApiResponse.success(
                chatService.getConversationsForHr(principal.id(), search, page, pageSize)));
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
    @Operation(summary = "Get unread message count for HR company")
    public ResponseEntity<ApiResponse<Integer>> getUnreadCount(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.success(chatService.getUnreadMessageCount(principal.id())));
    }
}
