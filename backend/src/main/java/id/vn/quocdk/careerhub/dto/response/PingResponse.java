package id.vn.quocdk.careerhub.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Minimal response for the first API - used to verify the backend and Swagger UI are working.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Health-check response returned by the ping endpoint")
public class PingResponse {

    @Schema(description = "Health status of the service", example = "UP")
    private String status;

    @Schema(description = "Name of the service that answered", example = "careerhub-backend")
    private String service;

    @Schema(description = "Server time at the moment of the request")
    private Instant timestamp;

    public static PingResponse up() {
        return PingResponse.builder()
                .status("UP")
                .service("careerhub-backend")
                .timestamp(Instant.now())
                .build();
    }
}
