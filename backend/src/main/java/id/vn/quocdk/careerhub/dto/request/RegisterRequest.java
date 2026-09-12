package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Candidate self-registration payload")
public class RegisterRequest {

    @NotBlank
    @Schema(example = "Nguyen Van A")
    private String name;

    @NotBlank
    @Email
    @Schema(example = "candidate@example.com")
    private String email;

    @NotBlank
    @Size(min = 6, max = 72)
    @Schema(example = "abc123")
    private String password;

    @Schema(example = "0901234567")
    private String phone;
}
