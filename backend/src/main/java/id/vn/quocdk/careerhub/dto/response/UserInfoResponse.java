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
 * Equivalent to UserInfoDto.cs (JobHunter.Service.DTOs.User) in the old .NET backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "User summary row for the admin user list")
public class UserInfoResponse {

    private UUID id;
    private String name;
    private String phone;
    private String email;
    private String avatar;
    private String role;
    private boolean isDeleted;

    public static UserInfoResponse from(User user) {
        return UserInfoResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .phone(user.getPhone())
                .email(user.getEmail())
                .avatar(user.getAvatar())
                .role(user.getRole() != null ? user.getRole().getLabel() : null)
                .isDeleted(user.isDelete())
                .build();
    }
}
