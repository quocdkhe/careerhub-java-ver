package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to CurrentUserDto.cs (JobHunter.Service.DTOs.Auth) in the old .NET backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "The currently authenticated user's profile")
public class CurrentUserResponse {

    private UUID id;
    private String name;
    private String phone;
    private String email;
    private String avatar;
    private String role;

    // Always null until Company is ported — equivalent to
    // "user.Role == UserRole.HR ? user.Company?.Status : null" in UserUseCase.cs.
    private Boolean isCompanyActive;

    public static CurrentUserResponse from(User user) {
        return CurrentUserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .phone(user.getPhone())
                .email(user.getEmail())
                .avatar(user.getAvatar())
                .role(user.getRole() != null ? user.getRole().getLabel() : null)
                .isCompanyActive(null)
                .build();
    }
}
