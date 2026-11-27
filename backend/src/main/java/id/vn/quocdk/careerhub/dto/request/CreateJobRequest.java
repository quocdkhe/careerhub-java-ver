package id.vn.quocdk.careerhub.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import id.vn.quocdk.careerhub.constant.JobCurrency;
import id.vn.quocdk.careerhub.constant.JobWorkType;
import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateJobRequest {

    private String name;
    private List<String> education = Collections.emptyList();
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
    private List<UUID> experienceLevels = Collections.emptyList();
    private String experienceRequirement;
    private List<String> requiredSkills = Collections.emptyList();
    private List<String> preferredSkills = Collections.emptyList();
    private List<String> niceToHave = Collections.emptyList();
    private String responsibilities;
    private String requirements;
    private String benefits;
}
