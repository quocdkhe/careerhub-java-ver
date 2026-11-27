package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import id.vn.quocdk.careerhub.constant.JobCurrency;
import id.vn.quocdk.careerhub.constant.JobWorkType;
import java.math.BigDecimal;
import java.util.List;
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
public class JobDetailResponse {

    private UUID id;
    private String name;
    private List<String> education;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private JobCurrency currency;

    @JsonProperty("isNegotiable")
    private boolean isNegotiable;

    private JobWorkType jobWorkType;
    private String experiedDate;
    private UUID category;
    private UUID subCategory;
    private UUID branch;
    private List<UUID> experienceLevels;
    private String experienceRequirement;
    private List<String> requiredSkills;
    private List<String> preferredSkills;
    private List<String> niceToHave;
    private String responsibilities;
    private String requirements;
    private String benefits;
}
