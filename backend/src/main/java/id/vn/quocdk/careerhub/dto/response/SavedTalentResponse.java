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
public class SavedTalentResponse {
    private UUID resumeId;

    @JsonProperty("isSaved")
    private boolean isSaved;

    private String note;
    private Instant savedAt;
}
