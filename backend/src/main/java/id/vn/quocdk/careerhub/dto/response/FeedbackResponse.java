package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.constant.FeedbackSatisfaction;
import id.vn.quocdk.careerhub.constant.FeedbackStatus;
import id.vn.quocdk.careerhub.constant.FeedbackTopic;
import id.vn.quocdk.careerhub.entity.Feedback;
import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackResponse {

    private UUID id;
    private FeedbackTopic topic;
    private String description;
    private String phone;
    private String email;
    private FeedbackSatisfaction satisfaction;
    private FeedbackStatus status;
    private Instant createdAt;

    public static FeedbackResponse from(Feedback feedback) {
        return FeedbackResponse.builder()
                .id(feedback.getId())
                .topic(FeedbackTopic.valueOf(feedback.getTopic()))
                .description(feedback.getDescription())
                .phone(feedback.getPhone())
                .email(feedback.getEmail())
                .satisfaction(feedback.getSatisfaction() != null
                        ? FeedbackSatisfaction.valueOf(feedback.getSatisfaction())
                        : null)
                .status(FeedbackStatus.valueOf(feedback.getStatus()))
                .createdAt(feedback.getCreatedAt())
                .build();
    }
}
