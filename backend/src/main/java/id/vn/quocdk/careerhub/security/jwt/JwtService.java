package id.vn.quocdk.careerhub.security.jwt;

import id.vn.quocdk.careerhub.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import java.security.Key;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.HexFormat;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

/**
 * Pure JWT handling for access tokens. Equivalent to the access-token part of
 * AuthUseCase.cs (GenerateAccessToken / ValidateAccessToken) in the old .NET backend.
 *
 * Refresh tokens are NOT JWTs here (same as the old backend): they are opaque random
 * strings persisted in the refresh_tokens table, see RefreshTokenService.
 */
@Service
public class JwtService {

    private static final String CLAIM_EMAIL = "email";
    private static final String CLAIM_NAME = "name";
    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_PURPOSE = "purpose";
    private static final String CLAIM_PASSWORD_STAMP = "pwd_stamp";
    public static final String RESET_TOKEN_PURPOSE = "password_reset";

    private final JwtProperties properties;
    private final SecretKey key;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        if (properties.getSecret() == null || properties.getSecret().isBlank()) {
            throw new IllegalStateException("jwt.secret is not configured");
        }
        this.key = Keys.hmacShaKeyFor(properties.getSecret().getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }

    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plus(properties.getAccessTokenExpirationMinutes(), ChronoUnit.MINUTES);

        return Jwts.builder()
                .subject(user.getId().toString())
                .claim(CLAIM_EMAIL, user.getEmail())
                .claim(CLAIM_NAME, user.getName())
                .claim(CLAIM_ROLE, user.getRole() != null ? user.getRole().name() : null)
                .id(UUID.randomUUID().toString())
                .issuer(properties.getIssuer())
                .audience().add(properties.getAudience()).and()
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(key)
                .compact();
    }

    /**
     * Parses and validates an access token's signature/issuer/audience/expiration.
     *
     * @throws JwtException if the token is missing, malformed, expired, or fails
     *                       signature/issuer/audience checks.
     */
    public Claims parseAccessToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer(properties.getIssuer())
                    .requireAudience(properties.getAudience())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (SignatureException ex) {
            throw new JwtException("Invalid token signature", ex);
        }
    }

    public long getAccessTokenTtlSeconds() {
        return properties.getAccessTokenExpirationMinutes() * 60;
    }

    public Key getKey() {
        return key;
    }

    /**
     * Short-lived, single-use password reset token. Equivalent to GenerateResetToken in
     * AuthUseCase.cs: embeds a fingerprint of the current password hash so the token
     * self-invalidates once the password actually changes — no separate DB storage needed.
     */
    public String generatePasswordResetToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plus(properties.getResetTokenExpirationMinutes(), ChronoUnit.MINUTES);

        return Jwts.builder()
                .subject(user.getId().toString())
                .claim(CLAIM_EMAIL, user.getEmail())
                .claim(CLAIM_PURPOSE, RESET_TOKEN_PURPOSE)
                .claim(CLAIM_PASSWORD_STAMP, computePasswordStamp(user.getPassword()))
                .id(UUID.randomUUID().toString())
                .issuer(properties.getIssuer())
                .audience().add(properties.getAudience()).and()
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(key)
                .compact();
    }

    /**
     * Parses and validates a password reset token's signature/issuer/audience/expiration.
     * Callers must still check the "purpose" and "pwd_stamp" claims themselves.
     */
    public Claims parsePasswordResetToken(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .requireIssuer(properties.getIssuer())
                    .requireAudience(properties.getAudience())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (SignatureException ex) {
            throw new JwtException("Invalid token signature", ex);
        }
    }

    public static String computePasswordStamp(String passwordHash) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(passwordHash.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return HexFormat.of().withUpperCase().formatHex(bytes);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available", ex);
        }
    }
}
