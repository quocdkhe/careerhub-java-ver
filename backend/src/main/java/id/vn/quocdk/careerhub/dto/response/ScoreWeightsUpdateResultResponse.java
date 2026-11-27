package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.dto.request.ScoreWeightsDto;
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
public class ScoreWeightsUpdateResultResponse {
    private ScoreWeightsDto scoreWeights;
    private int totalCandidates;
    private int rescoredCount;
    private int failedCount;
}
