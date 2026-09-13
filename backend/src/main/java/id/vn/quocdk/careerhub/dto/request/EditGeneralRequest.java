package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to EditGeneralDto.cs (JobHunter.Service.DTOs.Company) in the old .NET backend.
 */
@Getter
@Setter
@Schema(description = "HR self-service update of the company's general info")
public class EditGeneralRequest {

    private String name;

    private String teamSize;

    private String websiteUrl;

    private String country;

    private String companyType;
}
