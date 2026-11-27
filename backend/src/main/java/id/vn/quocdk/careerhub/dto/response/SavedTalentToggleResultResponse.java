package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SavedTalentToggleResultResponse {
    @JsonProperty("isSaved")
    private boolean isSaved;
}
