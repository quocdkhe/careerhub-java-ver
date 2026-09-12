package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Login payload")
public class LoginRequest {

    @NotBlank
    @Email
    @Schema(example = "candidate@example.com")
    private String email;

    @NotBlank
    @Schema(example = "P@ssw0rd123")
    private String password;
}
