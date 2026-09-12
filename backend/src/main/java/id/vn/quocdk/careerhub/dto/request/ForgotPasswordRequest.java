package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to ForgotPasswordDto.cs (JobHunter.Service.DTOs.Auth) in the old .NET backend.
 */
@Getter
@Setter
@Schema(description = "Forgot-password payload")
public class ForgotPasswordRequest {

    @NotBlank
    @Email
    @Schema(example = "candidate@example.com")
    private String email;
}
