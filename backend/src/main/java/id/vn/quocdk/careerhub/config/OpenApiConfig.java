package id.vn.quocdk.careerhub.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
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
                        .version("v0.1"));
    }
}
