package id.vn.quocdk.careerhub.security.jwt;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;

/**
 * Handles requests to protected endpoints with no/invalid/expired JWT — returns 401 with
 * an explicit {@code "message": null} body (never a non-null message), unlike
 * GlobalExceptionHandler's other 401 (bad login credentials). The frontend's axios
 * interceptor (api.ts) only attempts a silent token refresh on a 401 that lacks a message,
 * distinguishing "your session expired, retry after refreshing" from "you typed the wrong
 * password" (which does carry a message and must not trigger a refresh+retry loop).
 */
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(
                "{\"success\":false,\"status\":401,\"message\":null,\"errorCode\":\"UNAUTHORIZED\",\"data\":null}");
    }
}
