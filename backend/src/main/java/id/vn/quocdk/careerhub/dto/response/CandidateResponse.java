package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.Instant;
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
public class CandidateResponse {

    private UUID applicationId;
    private UUID candidateId;
    private String candidateName;
    private String email;
    private String phone;
    private String resumeUrl;
    private Instant appliedAt;
    private String status;
    private BigDecimal matchScore;
    private boolean hasCoverLetter;

    @JsonProperty("isResume")
    private Boolean isResume;

    private List<String> skills;
    private List<CandidateWorkExperienceDto> workExperience;
    private List<CandidateEducationDto> education;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateWorkExperienceDto {
        private String company;
        private String role;
        private String start;
        private String end;

        @JsonProperty("isCurrent")
        private boolean isCurrent;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CandidateEducationDto {
        private String institution;
        private String degree;
        private String major;
    }
}
