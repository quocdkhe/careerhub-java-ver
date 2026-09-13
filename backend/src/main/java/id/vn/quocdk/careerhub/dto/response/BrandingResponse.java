package id.vn.quocdk.careerhub.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to BrandingResponseDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "HR company branding info")
public class BrandingResponse {

    private String overview;
    private String benefits;
    private List<String> teamPhotoUrls;
}
