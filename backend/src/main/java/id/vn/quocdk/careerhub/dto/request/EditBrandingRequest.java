package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to EditBrandingDto.cs (JobHunter.Service.DTOs.Company) in the old .NET backend.
 */
@Getter
@Setter
@Schema(description = "HR self-service update of the company's overview/benefits text")
public class EditBrandingRequest {

    private String overview;

    private String benefits;
}
