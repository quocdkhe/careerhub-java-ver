package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.request.ForgotPasswordRequest;
import id.vn.quocdk.careerhub.dto.request.GoogleLoginRequest;
import id.vn.quocdk.careerhub.dto.request.LoginRequest;
import id.vn.quocdk.careerhub.dto.request.ResetPasswordRequest;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.exception.InvalidCredentialsException;
import id.vn.quocdk.careerhub.security.jwt.CookieUtil;
import id.vn.quocdk.careerhub.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Equivalent to AuthController.cs in the old .NET backend, ported to httpOnly cookies only
 * (no token ever returned in the response body). Registration lives in UserController now,
 * matching UserController.cs (Register) in the old backend.
 *
 * Every response is wrapped in {@link ApiResponse}, matching ResponseBase&lt;string&gt; in
 * the old backend — these endpoints never put the user profile in "data", only a message
 * (the frontend fetches the profile separately via GET /api/v1/users/me).
 */
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Auth", description = "Login, Google login, logout, refresh, forgot/reset password")
public class AuthController {

    private final AuthService authService;
    private final CookieUtil cookieUtil;

    public AuthController(AuthService authService, CookieUtil cookieUtil) {
        this.authService = authService;
        this.cookieUtil = cookieUtil;
    }

    @PostMapping("/login")
    @Operation(summary = "Log in and receive httpOnly access_token/refresh_token cookies")
    public ResponseEntity<ApiResponse<String>> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        AuthService.AuthResult result = authService.login(request);
        cookieUtil.setAuthCookies(response, result.accessToken(), result.refreshToken());
        return ResponseEntity.ok(ApiResponse.message("Đăng nhập thành công"));
    }

    @PostMapping("/google")
    @Operation(summary = "Log in (or auto-register) via a Google access token")
    public ResponseEntity<ApiResponse<String>> googleLogin(
            @Valid @RequestBody GoogleLoginRequest request, HttpServletResponse response) {
        AuthService.AuthResult result = authService.googleLogin(request);
        cookieUtil.setAuthCookies(response, result.accessToken(), result.refreshToken());
        return ResponseEntity.ok(ApiResponse.message("Đăng nhập Google thành công"));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate the refresh token and issue a new access token",
            description = "The refresh_token httpOnly cookie is read automatically from the browser; "
                    + "no manual input is required.")
    public ResponseEntity<ApiResponse<String>> refresh(
            @Parameter(hidden = true)
            @CookieValue(name = CookieUtil.REFRESH_TOKEN_COOKIE, required = false) String refreshToken,
            HttpServletResponse response) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new InvalidCredentialsException("Không tìm thấy refresh token");
        }
        AuthService.AuthResult result = authService.refresh(refreshToken);
        cookieUtil.setAuthCookies(response, result.accessToken(), result.refreshToken());
        return ResponseEntity.ok(ApiResponse.message("Refresh thành công"));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke the refresh token and clear auth cookies")
    public ResponseEntity<ApiResponse<String>> logout(
            @Parameter(hidden = true)
            @CookieValue(name = CookieUtil.REFRESH_TOKEN_COOKIE, required = false) String refreshToken,
            HttpServletResponse response) {
        authService.logout(refreshToken);
        cookieUtil.clearAuthCookies(response);
        return ResponseEntity.ok(ApiResponse.message("Đăng xuất thành công"));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Send a password reset link if the email is registered")
    public ResponseEntity<ApiResponse<String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        // Anti-enumeration: identical response whether or not the email is registered.
        return ResponseEntity.ok(ApiResponse.message("Nếu email tồn tại, liên kết đặt lại mật khẩu đã được gửi."));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset the password using a token from the forgot-password email")
    public ResponseEntity<ApiResponse<String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.message("Đặt lại mật khẩu thành công"));
    }
}
