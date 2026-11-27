package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class TalentCardResponse {

    private UUID resumeId;

    @Builder.Default
    private String displayName = "";

    private String location;
    private String summary;
    private double yearsOfExperience;
    private List<TalentExperienceDto> experiences;
    private List<TalentEducationEntryDto> education;
    private List<String> topSkills;
    private List<String> languages;

    @JsonProperty("isSaved")
    private boolean isSaved;

    private String note;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TalentExperienceDto {
        private String role;
        private String company;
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
    public static class TalentEducationEntryDto {
        private String institution;
        private String degree;
        private String major;
    }
}
