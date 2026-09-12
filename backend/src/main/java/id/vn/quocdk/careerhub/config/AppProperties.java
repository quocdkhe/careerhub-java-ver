package id.vn.quocdk.careerhub.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Binds the `app.*` properties. Equivalent to the "App:*" section in appsettings.json
 * (FrontendBaseUrl, ResetPasswordPath) in the old .NET backend.
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private String frontendBaseUrl = "http://localhost:3000";

    private String resetPasswordPath = "/reset-password";

    private final Mail mail = new Mail();

    @Getter
    @Setter
    public static class Mail {
        /** Equivalent to "Email:FromEmail" in appsettings.json. */
        private String fromEmail = "";

        /** Equivalent to "Email:FromName" in appsettings.json. */
        private String fromName = "JobHunter";
    }
}
