package id.vn.quocdk.careerhub.security.jwt;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;

/**
 * Handles requests where the JWT is valid but the role doesn't match (e.g. a Candidate
 * hitting an Admin-only endpoint) — returns 403. Distinct from
 * JwtAuthenticationEntryPoint's 401 so the frontend never confuses "wrong role" with
 * "session expired" and attempts a pointless token refresh.
 */
public class JwtAccessDeniedHandler implements AccessDeniedHandler {

    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException) throws IOException {
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(
                "{\"success\":false,\"status\":403,\"message\":\"Bạn không có quyền truy cập tài nguyên này.\","
                        + "\"errorCode\":\"FORBIDDEN\",\"data\":null}");
    }
}
