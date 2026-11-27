package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.constant.FeedbackStatus;
import id.vn.quocdk.careerhub.dto.request.CreateFeedbackRequest;
import id.vn.quocdk.careerhub.entity.Feedback;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.repository.FeedbackRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.FeedbackService;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackServiceImpl implements FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;

    public FeedbackServiceImpl(FeedbackRepository feedbackRepository, UserRepository userRepository) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public void createFeedback(UUID userId, CreateFeedbackRequest request) {
        User user = userId != null ? userRepository.getReferenceById(userId) : null;
        Feedback feedback = Feedback.builder()
                .user(user)
                .topic(request.getTopic().name())
                .description(request.getDescription())
                .phone(request.getPhone())
                .email(request.getEmail())
                .satisfaction(request.getSatisfaction() != null ? request.getSatisfaction().name() : null)
                .status(FeedbackStatus.Unseen.name())
                .build();
        feedbackRepository.save(feedback);
    }
}
