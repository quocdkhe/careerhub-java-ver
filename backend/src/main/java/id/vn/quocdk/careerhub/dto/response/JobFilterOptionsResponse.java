package id.vn.quocdk.careerhub.dto.response;

import java.util.List;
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
public class JobFilterOptionsResponse {

    private List<CategoryOptionDto> categories;
    private List<LevelOptionDto> levels;
    private List<String> workTypes;
    private List<String> locations;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryOptionDto {
        private String name;
        private String slug;
        private List<SubcategoryOptionDto> subcategories;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SubcategoryOptionDto {
        private String name;
        private String slug;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LevelOptionDto {
        private String name;
        private String slug;
    }
}
