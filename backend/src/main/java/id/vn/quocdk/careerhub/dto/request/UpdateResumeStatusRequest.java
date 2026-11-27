package id.vn.quocdk.careerhub.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateResumeStatusRequest {

    @JsonProperty("isLookingForJob")
    private boolean isLookingForJob;
}
