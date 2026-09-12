package id.vn.quocdk.careerhub.dto.request;

import id.vn.quocdk.careerhub.entity.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to CreateUserDto.cs in the old .NET backend (admin-only user creation).
 */
@Getter
@Setter
@Schema(description = "Admin payload for creating a user")
public class CreateUserRequest {

    @Schema(example = "Nguyen Van A")
    private String name;

    @Schema(example = "0901234567")
    private String phone;

    @NotBlank
    @Size(min = 6, max = 72)
    @Schema(example = "abc123")
    private String password;

    @NotBlank
    @Email
    @Schema(example = "user@example.com")
    private String email;

    @Schema(example = "CANDIDATE")
    private UserRole role;
}
