package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class ResumeResponse {

    private UUID id;
    private String fileName;
    private String fileUrl;
    private Instant createdDate;

    @JsonProperty("isLookingForJob")
    private boolean isLookingForJob;

    @JsonProperty("isResume")
    private Boolean isResume;
}
