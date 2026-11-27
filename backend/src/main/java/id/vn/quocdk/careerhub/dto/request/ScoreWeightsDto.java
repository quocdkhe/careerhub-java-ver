package id.vn.quocdk.careerhub.dto.request;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ScoreWeightsDto {
    private BigDecimal semantic = BigDecimal.ZERO;
    private BigDecimal skills = BigDecimal.ZERO;
    private BigDecimal experience = BigDecimal.ZERO;
    private BigDecimal education = BigDecimal.ZERO;
    private BigDecimal location = BigDecimal.ZERO;
}
