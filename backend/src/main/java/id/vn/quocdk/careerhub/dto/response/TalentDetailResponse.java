package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class TalentDetailResponse {

    private UUID resumeId;

    @Builder.Default
    private String displayName = "";

    private String email;
    private String phone;
    private String fileUrl;
    private String summary;
    private String location;
    private Boolean willingToRelocate;
    private double yearsOfExperience;
    private List<String> skills;
    private List<String> languages;
    private List<TalentDetailExperienceDto> experiences;
    private List<TalentDetailProjectDto> projects;
    private List<TalentDetailEducationEntryDto> education;

    @JsonProperty("isSaved")
    private boolean isSaved;

    private String note;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TalentDetailExperienceDto {
        private String role;
        private String company;
        private String start;
        private String end;

        @JsonProperty("isCurrent")
        private boolean isCurrent;

        private Integer months;
        private List<String> techStack;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TalentDetailProjectDto {
        private String name;
        private List<String> techStack;
        private String description;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TalentDetailEducationEntryDto {
        private String institution;
        private String degree;
        private String degreeRaw;
        private String major;
    }
}
