# security

Authentication/authorization components, used alongside `SecurityConfig` in the `config` package.

- `security/jwt/` — generates & verifies JWTs (access token, refresh token), the JWT filter runs before
  every request.
- `UserPrincipal.java` / `CustomUserDetailsService.java` — implement `UserDetails`/`UserDetailsService`
  so Spring Security knows how to load a user.
- `OAuth2LoginSuccessHandler.java` — handles what happens after a successful Google login (equivalent to
  the Google OAuth part of `AuthController`/`JwtConfig.cs` in the old .NET backend).
