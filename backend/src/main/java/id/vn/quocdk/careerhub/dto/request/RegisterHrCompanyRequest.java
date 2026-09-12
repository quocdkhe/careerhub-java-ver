package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to RegisterHrCompanyRequest.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend — admin-only creation of a pre-approved HR user + company.
 */
@Getter
@Setter
@Schema(description = "Admin payload for directly creating an HR user + company")
public class RegisterHrCompanyRequest {

    @NotBlank
    @Schema(example = "Nguyen Van A")
    private String hrName;

    @NotBlank
    @Email
    @Schema(example = "hr@example.com")
    private String email;

    private String phone;

    @NotBlank
    @Size(min = 6, max = 72)
    @Schema(example = "abc123")
    private String password;

    @NotBlank
    @Schema(example = "Acme Corp")
    private String companyName;

    private String websiteUrl;
    private String taxCode;
    private String country;
    private String companyType;
    private String teamSize;
    private String overview;
    private String ercFileUrl;
}
