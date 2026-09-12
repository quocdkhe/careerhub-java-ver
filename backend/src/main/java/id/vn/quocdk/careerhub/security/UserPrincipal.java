package id.vn.quocdk.careerhub.security;

import java.util.UUID;

/**
 * Authenticated principal extracted from the access token's claims — no DB round-trip
 * on every request. Available via SecurityContextHolder / @AuthenticationPrincipal.
 */
public record UserPrincipal(UUID id, String email, String role) {
}
