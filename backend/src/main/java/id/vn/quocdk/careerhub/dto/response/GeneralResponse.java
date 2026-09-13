package id.vn.quocdk.careerhub.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to GeneralResponseDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "HR company general info")
public class GeneralResponse {

    private String name;
    private String teamSize;
    private String websiteUrl;
    private String country;
    private String companyType;
    private String logoUrl;
    private String coverUrl;
    private String ercFileUrl;
}
