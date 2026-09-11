# security/jwt

Xử lý JWT thuần túy.

- `JwtService.java` — sinh token (`generateAccessToken`, `generateRefreshToken`), verify, đọc claims.
  Dùng thư viện `io.jsonwebtoken:jjwt-*` (chưa có sẵn trong `build.gradle.kts`, cần thêm khi triển khai).
- `JwtAuthenticationFilter.java` — `OncePerRequestFilter`, đọc header `Authorization: Bearer <token>`,
  set `SecurityContext` nếu token hợp lệ.

Secret key và thời hạn token nên đọc từ `application.properties`/biến môi trường, không hardcode.
