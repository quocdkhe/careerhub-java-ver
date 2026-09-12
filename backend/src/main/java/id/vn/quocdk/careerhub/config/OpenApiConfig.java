package id.vn.quocdk.careerhub.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Swagger UI / OpenAPI metadata configuration.
 * Swagger UI: /swagger-ui.html
 * OpenAPI JSON spec: /v3/api-docs
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI careerhubOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("CareerHub API")
                        .description("REST API for the CareerHub - Smart Career Platform")
                        .version("v0.1"))
                .components(new Components()
                        .addSecuritySchemes("cookieAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.APIKEY)
                                .in(SecurityScheme.In.COOKIE)
                                .name("access_token")
                                .description("httpOnly JWT cookie set by /api/v1/auth/login")));
    }
}
