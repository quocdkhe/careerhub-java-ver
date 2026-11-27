package id.vn.quocdk.careerhub.config;

import id.vn.quocdk.careerhub.security.jwt.JwtAccessDeniedHandler;
import id.vn.quocdk.careerhub.security.jwt.JwtAuthenticationEntryPoint;
import id.vn.quocdk.careerhub.security.jwt.JwtAuthenticationFilter;
import id.vn.quocdk.careerhub.security.jwt.JwtService;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpMethod;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

/**
 * Spring Security configuration: stateless (JWT-in-httpOnly-cookie), no CSRF, no
 * DaoAuthenticationProvider / UserDetailsService needed since login is a plain
 * repository lookup + PasswordEncoder check in AuthServiceImpl.
 *
 * Equivalent to JwtConfiguration.cs in the old .NET backend.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(
            HttpSecurity http,
            JwtService jwtService,
            @Qualifier("corsConfigurationSource") CorsConfigurationSource corsConfigurationSource) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Swagger UI + OpenAPI docs (default UI + our custom themed page)
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()
                        // Actuator health check (K8s probe)
                        .requestMatchers("/actuator/health/**").permitAll()
                        // Auth endpoints must be reachable without being authenticated yet
                        .requestMatchers("/api/v1/auth/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/users/register").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/feedbacks").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/companies/register", "/api/v1/companies/upload-erc")
                        .permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/companies/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/categories", "/api/v1/experienceLevels").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/jobs/applications/me").hasAuthority("ROLE_CANDIDATE")
                        .requestMatchers(HttpMethod.GET, "/api/v1/jobs/**").permitAll()
                        .requestMatchers("/api/v1/ping").permitAll()
                        // Admin-only user management — matches [Authorize(Roles = "Admin")] on
                        // UserController.cs's GetUsers/DeleteUser/CreateUser.
                        .requestMatchers(HttpMethod.GET, "/api/v1/users").hasAuthority("ROLE_ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/v1/users").hasAuthority("ROLE_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/users/**").hasAuthority("ROLE_ADMIN")
                        // Admin-only — matches the class-level [Authorize(Roles = "Admin")] on
                        // AdminController.cs.
                        .requestMatchers("/api/v1/admin/**").hasAuthority("ROLE_ADMIN")
                        // HR-only — matches the class-level [Authorize(Roles = "HR")] on
                        // HrCompanyController.cs.
                        .requestMatchers("/api/v1/hr/talent-search/**").hasAnyAuthority("ROLE_HR", "ROLE_ADMIN")
                        .requestMatchers("/api/v1/hr/**").hasAuthority("ROLE_HR")
                        .requestMatchers("/api/v1/candidate/**").hasAuthority("ROLE_CANDIDATE")
                        .anyRequest().authenticated()
                )
                .exceptionHandling(exceptionHandling -> exceptionHandling
                        .authenticationEntryPoint(new JwtAuthenticationEntryPoint())
                        .accessDeniedHandler(new JwtAccessDeniedHandler()))
                .addFilterBefore(new JwtAuthenticationFilter(jwtService), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
