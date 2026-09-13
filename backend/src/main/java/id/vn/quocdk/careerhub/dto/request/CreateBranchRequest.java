package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to CreateBranchRequestDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend — used for both creating and updating a branch.
 */
@Getter
@Setter
@Schema(description = "Create/update a company branch")
public class CreateBranchRequest {

    @NotBlank
    @Schema(example = "Chi nhánh Quận 1")
    private String name;

    @NotBlank
    @Schema(example = "123 Nguyễn Huệ")
    private String address;

    @NotBlank
    @Schema(example = "Hồ Chí Minh")
    private String city;
}
