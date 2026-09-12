package id.vn.quocdk.careerhub.service;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Equivalent to IGoogleAuthService / GoogleAuthService.cs (JobHunter.Service.Service) in the
 * old .NET backend.
 */
public interface GoogleAuthService {

    GoogleUserInfo getUserInfo(String accessToken);

    /**
     * Equivalent to GoogleUserInfoDto.cs. Field names follow Google's userinfo response
     * (snake_case), mapped via Jackson.
     */
    record GoogleUserInfo(
            @JsonProperty("sub") String subject,
            @JsonProperty("email") String email,
            @JsonProperty("email_verified") boolean emailVerified,
            @JsonProperty("name") String name,
            @JsonProperty("picture") String picture) {
    }
}
