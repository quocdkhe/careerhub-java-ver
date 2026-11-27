package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.constant.FeedbackStatus;
import id.vn.quocdk.careerhub.constant.FeedbackTopic;
import id.vn.quocdk.careerhub.dto.response.FeedbackResponse;
import id.vn.quocdk.careerhub.dto.response.PageResponse;
import id.vn.quocdk.careerhub.entity.Feedback;
import id.vn.quocdk.careerhub.repository.FeedbackRepository;
import id.vn.quocdk.careerhub.service.AdminFeedbackService;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminFeedbackServiceImpl implements AdminFeedbackService {

    private final FeedbackRepository feedbackRepository;

    public AdminFeedbackServiceImpl(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<FeedbackResponse> getFeedbacks(
            int page, int limit, FeedbackTopic topic, FeedbackStatus status) {
        if (page < 1) {
            throw new IllegalArgumentException("Page must be greater than 0");
        }
        if (limit < 1) {
            throw new IllegalArgumentException("Limit must be greater than 0");
        }

        Page<Feedback> result = feedbackRepository.findByFilters(
                topic != null ? topic.name() : null,
                status != null ? status.name() : null,
                PageRequest.of(page - 1, limit));

        return new PageResponse<>(
                result.getContent().stream().map(FeedbackResponse::from).toList(),
                page,
                limit,
                result.getTotalElements());
    }

    @Override
    @Transactional
    public void markFeedbackAsSeen(UUID id) {
        int updated = feedbackRepository.markAsSeen(id);
        if (updated == 0) {
            throw new NoSuchElementException("Feedback not found");
        }
    }
}
