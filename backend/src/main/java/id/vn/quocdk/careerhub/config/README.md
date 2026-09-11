# config

Cấu hình bean cho toàn ứng dụng, dùng `@Configuration`.

Ví dụ file sẽ đặt ở đây:
- `SecurityConfig.java` — cấu hình Spring Security (filter chain, CORS, JWT filter)
- `RabbitMQConfig.java` — khai báo Exchange/Queue/Binding, `MessageConverter` (JSON)
- `WebConfig.java` — CORS, interceptor, `ObjectMapper` tùy chỉnh
- `OpenApiConfig.java` — cấu hình Swagger/OpenAPI (springdoc)

Quy ước: mỗi file chỉ cấu hình **một** mối quan tâm (security, messaging, web...), không gộp chung.
