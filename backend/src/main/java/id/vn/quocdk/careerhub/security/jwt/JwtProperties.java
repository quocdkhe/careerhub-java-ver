package id.vn.quocdk.careerhub.security.jwt;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Binds the `jwt.*` properties. Equivalent to the "Jwt:*" section read via IConfiguration
 * in the old .NET backend (see JwtConfiguration.cs / AuthUseCase.cs).
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {

    /** HMAC-SHA256 signing secret. Must be overridden via JWT_SECRET in real environments. */
    private String secret = "";

    private String issuer = "careerhub";

    private String audience = "careerhub-client";

    /** Access token lifetime, in minutes. */
    private long accessTokenExpirationMinutes = 15;

    /** Refresh token lifetime, in days. */
    private long refreshTokenExpirationDays = 7;

    /** Password reset token lifetime, in minutes. */
    private long resetTokenExpirationMinutes = 15;

    /** Whether cookies are marked Secure (must be true in production/HTTPS). */
    private boolean cookieSecure = false;

    private String cookieSameSite = "Lax";

    /** Optional cookie Domain (e.g. ".quocdk.id.vn") to share cookies across subdomains. */
    private String cookieDomain = "";
}
