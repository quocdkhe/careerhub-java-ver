package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.exception.InvalidCredentialsException;
import id.vn.quocdk.careerhub.service.GoogleAuthService;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Equivalent to GoogleAuthService.cs (JobHunter.Service.Service) in the old .NET backend.
 */
@Service
public class GoogleAuthServiceImpl implements GoogleAuthService {

    private static final String USER_INFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

    private final RestClient restClient = RestClient.create();

    @Override
    public GoogleUserInfo getUserInfo(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new IllegalArgumentException("Missing Google access token");
        }

        GoogleUserInfo userInfo;
        try {
            userInfo = restClient.get()
                    .uri(USER_INFO_URL)
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                    .retrieve()
                    .body(GoogleUserInfo.class);
        } catch (RestClientException ex) {
            throw new InvalidCredentialsException("Invalid Google access token");
        }

        if (userInfo == null || userInfo.subject() == null || userInfo.subject().isBlank()
                || userInfo.email() == null || userInfo.email().isBlank()) {
            throw new InvalidCredentialsException("Could not verify Google account information");
        }

        return userInfo;
    }
}
