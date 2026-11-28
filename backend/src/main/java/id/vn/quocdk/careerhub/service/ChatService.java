package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.ConversationSummaryResponse;
import id.vn.quocdk.careerhub.dto.response.MessageResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import java.util.UUID;

public interface ChatService {

    ConversationSummaryResponse startConversation(UUID userId, UUID applicationId);

    ConversationSummaryResponse startConversationWithTalent(UUID hrUserId, UUID resumeId);

    PageResponse<ConversationSummaryResponse> getConversationsForHr(
            UUID hrUserId, String search, int page, int pageSize);

    PageResponse<ConversationSummaryResponse> getConversationsForCandidate(
            UUID candidateUserId, String search, int page, int pageSize);

    PageResponse<MessageResponse> getMessages(UUID userId, UUID conversationId, int page, int pageSize);

    MessageResponse sendMessage(UUID userId, UUID conversationId, String content);

    void markAsRead(UUID userId, UUID conversationId);

    int getUnreadMessageCount(UUID userId);
}
