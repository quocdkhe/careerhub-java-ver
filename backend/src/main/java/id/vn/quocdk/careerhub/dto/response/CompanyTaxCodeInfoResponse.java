package id.vn.quocdk.careerhub.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to CompanyTaxCodeInfoDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend. Also used to deserialize the VietQR business-lookup response's "data" object
 * directly — field names already match VietQR's camelCase JSON.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Business info looked up from a tax code via VietQR")
public class CompanyTaxCodeInfoResponse {

    private String name;
    private String internationalName;
    private String shortName;
    private String address;
    private String status;
}
