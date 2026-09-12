package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.config.AppProperties;
import id.vn.quocdk.careerhub.dto.request.ForgotPasswordRequest;
import id.vn.quocdk.careerhub.dto.request.GoogleLoginRequest;
import id.vn.quocdk.careerhub.dto.request.LoginRequest;
import id.vn.quocdk.careerhub.dto.request.ResetPasswordRequest;
import id.vn.quocdk.careerhub.entity.RefreshToken;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.exception.InvalidCredentialsException;
import id.vn.quocdk.careerhub.repository.RefreshTokenRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.security.jwt.JwtProperties;
import id.vn.quocdk.careerhub.security.jwt.JwtService;
import id.vn.quocdk.careerhub.service.AuthService;
import id.vn.quocdk.careerhub.service.EmailService;
import id.vn.quocdk.careerhub.service.GoogleAuthService;
import id.vn.quocdk.careerhub.service.GoogleAuthService.GoogleUserInfo;
import id.vn.quocdk.careerhub.dto.response.UserResponse;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Equivalent to AuthUseCase.cs in the old .NET backend.
 *
 * Refresh tokens follow the same design as the .NET version: an opaque random string,
 * persisted in the refresh_tokens table, rotated (old one revoked, new one issued) on
 * every refresh — never a JWT itself.
 */
@Service
public class AuthServiceImpl implements AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;
    private final GoogleAuthService googleAuthService;
    private final EmailService emailService;
    private final AppProperties appProperties;

    public AuthServiceImpl(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            JwtProperties jwtProperties,
            GoogleAuthService googleAuthService,
            EmailService emailService,
            AppProperties appProperties) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.jwtProperties = jwtProperties;
        this.googleAuthService = googleAuthService;
        this.emailService = emailService;
        this.appProperties = appProperties;
    }

    @Override
    @Transactional
    public AuthResult login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .filter(u -> !u.isDelete())
                .orElseThrow(InvalidCredentialsException::new);

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException();
        }

        return issueTokens(user);
    }

    @Override
    @Transactional
    public AuthResult googleLogin(GoogleLoginRequest request) {
        GoogleUserInfo googleUser = googleAuthService.getUserInfo(request.getAccessToken());

        if (!googleUser.emailVerified()) {
            throw new InvalidCredentialsException("Google email is not verified");
        }

        User user = userRepository.findByGoogleIdOrEmail(googleUser.subject(), googleUser.email())
                .orElse(null);

        if (user != null && user.isDelete()) {
            throw new NoSuchElementException("Account not found");
        }

        if (user == null) {
            user = User.builder()
                    .email(googleUser.email())
                    .googleId(googleUser.subject())
                    .name(googleUser.name() != null && !googleUser.name().isBlank()
                            ? googleUser.name()
                            : googleUser.email().split("@")[0])
                    .avatar(googleUser.picture())
                    .password(passwordEncoder.encode(generateRandomPassword()))
                    .role(UserRole.CANDIDATE)
                    .isDelete(false)
                    .build();
            user = userRepository.save(user);
        } else if (user.getGoogleId() == null || user.getGoogleId().isBlank()
                || !java.util.Objects.equals(user.getAvatar(), googleUser.picture())) {
            user.setGoogleId(googleUser.subject());
            user.setAvatar(googleUser.picture());
            user = userRepository.save(user);
        }

        return issueTokens(user);
    }

    @Override
    @Transactional
    public AuthResult refresh(String refreshTokenValue) {
        RefreshToken storedToken = refreshTokenRepository.findByToken(refreshTokenValue)
                .filter(RefreshToken::isValid)
                .orElseThrow(InvalidCredentialsException::new);

        User user = storedToken.getUser();
        if (user.isDelete()) {
            throw new InvalidCredentialsException();
        }

        storedToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(storedToken);

        return issueTokens(user);
    }

    @Override
    @Transactional
    public void logout(String refreshTokenValue) {
        if (refreshTokenValue == null || refreshTokenValue.isBlank()) {
            return;
        }
        refreshTokenRepository.revokeByToken(refreshTokenValue, Instant.now());
    }

    @Override
    @Transactional(readOnly = true)
    public void forgotPassword(ForgotPasswordRequest request) {
        // Anti-enumeration: only send when the account exists, but the controller returns
        // the same generic message either way — never signal existence to the caller.
        userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .filter(user -> !user.isDelete())
                .ifPresent(this::sendResetPasswordEmail);
    }

    private void sendResetPasswordEmail(User user) {
        String token = jwtService.generatePasswordResetToken(user);

        String baseUrl = trimTrailingSlash(appProperties.getFrontendBaseUrl());
        String path = appProperties.getResetPasswordPath();
        String resetLink = baseUrl + path + "?token=" + URLEncoder.encode(token, StandardCharsets.UTF_8);

        emailService.sendEmail(user.getEmail(), "Đặt lại mật khẩu JobHunter", buildResetEmailBody(user.getName(), resetLink));
    }

    private static String trimTrailingSlash(String value) {
        return value != null && value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }

    private static String buildResetEmailBody(String name, String resetLink) {
        return """
                <div style="font-family: Arial, sans-serif; font-size: 14px; color: #333;">
                    <p>Xin chào %s,</p>
                    <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản JobHunter của bạn.
                       Nhấn vào nút bên dưới để đặt lại mật khẩu. Liên kết sẽ hết hạn sau 15 phút.</p>
                    <p style="margin: 24px 0;">
                        <a href="%s"
                           style="background:#2563eb;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;">
                           Đặt lại mật khẩu
                        </a>
                    </p>
                    <p>Nếu nút không hoạt động, hãy sao chép liên kết sau vào trình duyệt:</p>
                    <p><a href="%s">%s</a></p>
                    <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
                </div>""".formatted(name, resetLink, resetLink, resetLink);
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        Claims claims;
        try {
            claims = jwtService.parsePasswordResetToken(request.getToken());
        } catch (JwtException | IllegalArgumentException ex) {
            throw new InvalidCredentialsException("Invalid or expired token");
        }

        String purpose = claims.get("purpose", String.class);
        if (!JwtService.RESET_TOKEN_PURPOSE.equals(purpose)) {
            throw new InvalidCredentialsException("Invalid token");
        }

        UUID userId;
        try {
            userId = UUID.fromString(claims.getSubject());
        } catch (IllegalArgumentException ex) {
            throw new InvalidCredentialsException("Invalid token");
        }

        User user = userRepository.findById(userId)
                .filter(u -> !u.isDelete())
                .orElseThrow(() -> new NoSuchElementException("Account not found"));

        // Single-use guard: if the password already changed since the token was issued,
        // the embedded fingerprint no longer matches, so the token is stale/used.
        String stamp = claims.get("pwd_stamp", String.class);
        if (!JwtService.computePasswordStamp(user.getPassword()).equals(stamp)) {
            throw new InvalidCredentialsException("Token has already been used or is no longer valid");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private AuthResult issueTokens(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshTokenValue = generateOpaqueToken();

        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenValue)
                .user(user)
                .expiresAt(Instant.now().plus(jwtProperties.getRefreshTokenExpirationDays(), ChronoUnit.DAYS))
                .build();
        refreshTokenRepository.save(refreshToken);

        return new AuthResult(UserResponse.from(user), accessToken, refreshTokenValue);
    }

    private String generateOpaqueToken() {
        byte[] bytes = new byte[64];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String generateRandomPassword() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
