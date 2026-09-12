package id.vn.quocdk.careerhub.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/**
 * Equivalent to GoogleLoginRequest.cs (JobHunter.Service.DTOs.Auth) in the old .NET backend.
 */
@Getter
@Setter
@Schema(description = "Google sign-in payload — the access token obtained by the frontend from Google")
public class GoogleLoginRequest {

    @NotBlank
    @JsonProperty("access_token")
    private String accessToken;
}
