package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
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
public class JobItemResponse {
    private UUID id;
    private String title;
    private String slug;
    private int applicationCount;
    private ScoreWeightsDto scoreWeights;
}
