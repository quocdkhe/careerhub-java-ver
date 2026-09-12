package id.vn.quocdk.careerhub.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Binds the "app.s3.*" properties. Equivalent to the "S3Credential:*" section in
 * appsettings.json in the old .NET backend.
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.s3")
public class S3Properties {

    private String apiEndpoint;
    private String publicUrl;
    private String bucketName;
    private String accessKey;
    private String secretKey;
}
