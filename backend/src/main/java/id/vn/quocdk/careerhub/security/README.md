# security

Thành phần liên quan xác thực/phân quyền, dùng cùng `SecurityConfig` ở package `config`.

- `security/jwt/` — sinh & verify JWT (access token, refresh token), JWT filter chạy trước mỗi request.
- `UserPrincipal.java` / `CustomUserDetailsService.java` — implement `UserDetails`/`UserDetailsService`
  để Spring Security biết cách load user.
- `OAuth2LoginSuccessHandler.java` — xử lý sau khi đăng nhập Google thành công (tương đương phần Google
  OAuth trong `AuthController`/`JwtConfig.cs` bên .NET cũ).
