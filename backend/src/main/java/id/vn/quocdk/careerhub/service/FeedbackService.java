package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.CreateFeedbackRequest;
import java.util.UUID;

public interface FeedbackService {
    void createFeedback(UUID userId, CreateFeedbackRequest request);
}
