package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.request.ForgotPasswordRequest;
import id.vn.quocdk.careerhub.dto.request.GoogleLoginRequest;
import id.vn.quocdk.careerhub.dto.request.LoginRequest;
import id.vn.quocdk.careerhub.dto.request.ResetPasswordRequest;
import id.vn.quocdk.careerhub.dto.response.UserResponse;

/**
 * Equivalent to IAuthUseCase / AuthUseCase.cs in the old .NET backend.
 * (Register lives in UserService now, matching UserUseCase.Register in the old backend.)
 */
public interface AuthService {

    AuthResult login(LoginRequest request);

    AuthResult googleLogin(GoogleLoginRequest request);

    AuthResult refresh(String refreshTokenValue);

    void logout(String refreshTokenValue);

    void forgotPassword(ForgotPasswordRequest request);

    void resetPassword(ResetPasswordRequest request);

    record AuthResult(UserResponse user, String accessToken, String refreshToken) {
    }
}
