# config

Bean configuration for the whole application, using `@Configuration`.

Files expected here:
- `SecurityConfig.java` — Spring Security configuration (filter chain, CORS, JWT filter)
- `RabbitMQConfig.java` — Exchange/Queue/Binding declarations, JSON `MessageConverter`
- `WebConfig.java` — CORS, interceptors, custom `ObjectMapper`
- `OpenApiConfig.java` — Swagger/OpenAPI configuration (springdoc)

Convention: each file configures **one** concern (security, messaging, web...), don't mix them together.
