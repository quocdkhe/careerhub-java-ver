package id.vn.quocdk.careerhub.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Minimal Spring Security configuration for early-stage API/Swagger testing.
 *
 * TODO: once the JWT filter is added (see the security.jwt package), replace the
 * "permitAll" rule for "/api/**" with real authorization rules
 * (authenticated(), hasRole(...), etc.).
 */
@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // Swagger UI + OpenAPI docs (default UI + our custom themed page)
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()
                        // Actuator health check (K8s probe)
                        .requestMatchers("/actuator/health/**").permitAll()
                        // Demo API - will be tightened once JWT is in place
                        .requestMatchers("/api/**").permitAll()
                        .anyRequest().authenticated()
                );
        return http.build();
    }
}
