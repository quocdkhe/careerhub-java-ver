package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.constant.FeedbackStatus;
import id.vn.quocdk.careerhub.constant.FeedbackTopic;
import id.vn.quocdk.careerhub.dto.response.FeedbackResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import java.util.UUID;

public interface AdminFeedbackService {
    PageResponse<FeedbackResponse> getFeedbacks(int page, int limit, FeedbackTopic topic, FeedbackStatus status);

    void markFeedbackAsSeen(UUID id);
}
