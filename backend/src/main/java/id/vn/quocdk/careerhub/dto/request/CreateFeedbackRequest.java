package id.vn.quocdk.careerhub.dto.request;

import id.vn.quocdk.careerhub.constant.FeedbackSatisfaction;
import id.vn.quocdk.careerhub.constant.FeedbackTopic;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateFeedbackRequest {

    @NotNull(message = "Topic is required")
    private FeedbackTopic topic;

    @NotBlank(message = "Description is required")
    private String description;

    private String phone;

    private String email;

    private FeedbackSatisfaction satisfaction;
}
