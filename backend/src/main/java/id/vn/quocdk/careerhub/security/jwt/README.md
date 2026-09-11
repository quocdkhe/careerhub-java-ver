# security/jwt

Pure JWT handling.

- `JwtService.java` — generates tokens (`generateAccessToken`, `generateRefreshToken`), verifies them,
  reads claims. Uses the `io.jsonwebtoken:jjwt-*` library (not yet in `build.gradle.kts`, add it when
  implementing this).
- `JwtAuthenticationFilter.java` — `OncePerRequestFilter`, reads the `Authorization: Bearer <token>`
  header, sets the `SecurityContext` if the token is valid.

The secret key and token lifetime should be read from `application.properties`/environment variables,
never hardcoded.
