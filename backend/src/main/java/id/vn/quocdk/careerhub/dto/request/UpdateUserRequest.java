package id.vn.quocdk.careerhub.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to UpdateUserRequestDto.cs in the old .NET backend. All fields optional —
 * only non-null ones are applied.
 */
@Getter
@Setter
@Schema(description = "Partial update payload for the current user's profile")
public class UpdateUserRequest {

    @Schema(example = "Nguyen Van A")
    private String name;

    @Schema(example = "0901234567")
    private String phone;

    @Size(min = 6, max = 72)
    @Schema(example = "newPassword123")
    private String password;
}
