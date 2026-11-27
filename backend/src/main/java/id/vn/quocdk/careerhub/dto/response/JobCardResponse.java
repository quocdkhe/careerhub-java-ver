package id.vn.quocdk.careerhub.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class JobCardResponse {

    private UUID id;
    private String title;
    private String companyName;
    private String companySlug;
    private String companyImage;
    private String salaryRange;
    private String experienceRequirement;
    private String workType;
    private Instant expiredAt;
    private List<String> requiredSkills;
    private String slug;
    private String city;
    private List<String> jobLevels;
}
