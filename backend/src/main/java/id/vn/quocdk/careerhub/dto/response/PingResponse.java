package id.vn.quocdk.careerhub.dto.response;

import java.time.Instant;

/**
 * Minimal response for the first API - used to verify the backend and Swagger UI are working.
 */
public record PingResponse(
        String status,
        String service,
        Instant timestamp
) {
    public static PingResponse up() {
        return new PingResponse("UP", "careerhub-backend", Instant.now());
    }
}
