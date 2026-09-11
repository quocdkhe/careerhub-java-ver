package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.response.PingResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * The project's first API - used to verify the backend and Swagger UI are running correctly.
 */
@RestController
@RequestMapping("/api/v1/ping")
@Tag(name = "Ping", description = "Simple health-check API, does not depend on the database")
public class PingController {

    @GetMapping
    @Operation(summary = "Check whether the server is alive", description = "Returns status UP along with the current timestamp")
    public ResponseEntity<PingResponse> ping() {
        return ResponseEntity.ok(PingResponse.up());
    }
}
