package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to ResetPasswordDto.cs (JobHunter.Service.DTOs.Auth) in the old .NET backend.
 */
@Getter
@Setter
@Schema(description = "Reset-password payload")
public class ResetPasswordRequest {

    @NotBlank
    private String token;

    @NotBlank
    @Size(min = 6, max = 72)
    @Schema(example = "newpass1")
    private String newPassword;
}
