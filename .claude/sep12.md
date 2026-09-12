# Session notes — Sep 12, 2026

Summary of the work done in this conversation (careerhub-java-version backend: JWT auth module,
Google login, forgot/reset password, register moved to UserController, CORS, GET /users/me,
role serialization fix, and a response-shape overhaul to strictly match the .NET API contract).

## Context

Continuation of the .NET → Java Spring Boot migration (careerhub-java-version/backend). Prior
session (sep11.md) scaffolded the project, added Swagger, and shipped a first `/api/v1/ping`
endpoint. This session built out the actual auth module against the old .NET backend
(JobHunterCapstoneProject/backend) as the reference implementation, using the exported OpenAPI
spec (docs/dotnet-openapi-spec.json, from the previous session) to keep the two APIs in sync.

## JWT auth module (httpOnly cookies) + Flyway migration

- Ported `User.cs`, `UserRole.cs`, `RefreshToken.cs` (auth-relevant fields only, no
  Company/Job/Cv relationships yet) to `entity/BaseEntity.java` (Lombok `@SuperBuilder`, UUID id
  + audit columns), `entity/User.java`, `entity/UserRole.java`, `entity/RefreshToken.java`.
- First Flyway migration `db/migration/V1__init.sql`: `users` + `refresh_tokens` tables.
- `security/jwt/`: `JwtProperties` (`jwt.*` config), `JwtService` (jjwt 0.12.6 — added to
  `build.gradle.kts` — HS256 access tokens, plus later a password-reset token variant),
  `CookieUtil` (sets/clears httpOnly `access_token`/`refresh_token` cookies),
  `JwtAuthenticationFilter` (reads the cookie, falls back to `Authorization: Bearer`, populates
  `SecurityContext` with a `UserPrincipal` built straight from JWT claims — no DB hit per request).
- Refresh tokens are opaque random strings persisted in `refresh_tokens` (rotated on every
  refresh), same design as the old `AuthUseCase.cs` — never JWTs themselves.
- `AuthService`/`AuthServiceImpl` + `AuthController`: login, refresh, logout. `SecurityConfig`:
  stateless sessions, BCrypt `PasswordEncoder` bean, JWT filter wired before
  `UsernamePasswordAuthenticationFilter`.
- Verified live end-to-end (register → login → refresh → logout, wrong-password → 401,
  duplicate-email → 409) before moving on.

## Exception handling matching ExceptionMiddleware.cs

- `dto/response/ApiResponse.java` mirrors `ResponseBase<T>` (`success`/`status`/`message`/
  `errorCode`/`data`).
- `exception/GlobalExceptionHandler.java` (`@RestControllerAdvice`) logs every exception
  (`log.error("Unhandled exception", ex)`, matching `_logger.LogError`) and maps exception types
  to the same status/errorCode pairs as the old `MapException` switch: `NoSuchElementException`
  → 404, `IllegalArgumentException`/validation → 400, `IllegalStateException`/
  `DuplicateEmailException` → 409, `InvalidCredentialsException` → 401, catch-all `Exception` →
  500 with a generic message (never leaks internals).
- Bug found and fixed mid-session: the catch-all handler was also swallowing Spring's own
  `NoResourceFoundException`/`NoHandlerFoundException` (unmapped routes), turning a plain 404
  into a 500. Added explicit handlers for those so unknown routes correctly 404.
- Relaxed password validation to `@Size(min = 6, max = 72)` per explicit request (was min 8).

## Google login, forgot/reset password, register moved to UserController

- Copied real credentials from the old `appsettings.json` into `application.properties`
  (gitignored, local-only) and `.example` (placeholders): Gmail SMTP (`spring.mail.*`,
  `app.mail.from-email/from-name`), `app.frontend-base-url`/`app.reset-password-path`, and
  `google.oauth.client-id` (kept for parity even though the backend never validates it itself —
  it verifies the access token directly against Google's userinfo endpoint).
- `service/GoogleAuthService` (+ impl using Spring's `RestClient`, no new dependency): calls
  `https://www.googleapis.com/oauth2/v3/userinfo` with the bearer token, validates
  subject/email/email_verified.
- `service/EmailService` (+ impl using Spring Boot's auto-configured `JavaMailSender`, replacing
  .NET's MailKit `SmtpClient`).
- Extended `JwtService` with `generatePasswordResetToken`/`parsePasswordResetToken`/
  `computePasswordStamp` — a short-lived JWT embedding a SHA-256 fingerprint of the current
  password hash, so the token self-invalidates the moment the password changes (single-use,
  no separate DB storage), same trick as `GenerateResetToken`/`ValidateResetToken` in
  `AuthUseCase.cs`.
- `AuthController` gained `/google`, `/forgot-password` (anti-enumeration — identical response
  whether or not the email exists), `/reset-password`.
- **Register moved out of `AuthController` into a new `UserService`/`UserServiceImpl` +
  `UserController` (`POST /api/v1/users/register`)**, matching `UserUseCase.Register` /
  `UserController.cs` in the old backend rather than `AuthUseCase`. `RegisterRequest` gained an
  optional `phone` field to match the old DTO. `SecurityConfig` updated: `/api/v1/users/register`
  public, `/api/v1/auth/register` no longer exists (404s correctly after the exception-handler
  fix above).
- Verified live with a real Gmail send: registered a user, triggered forgot-password, captured
  the real reset token (via a temporary debug log line, removed after verifying), reset the
  password, confirmed the old password now fails and the new one works, and confirmed the token
  is single-use. Verified a garbage Google access token cleanly 401s instead of 500ing.

## CORS

- No CORS config existed yet. Added `config/CorsConfig.java` (`CorsConfigurationSource` bean:
  any `http(s)://localhost:*` origin, common methods, all headers, `allowCredentials(true)` —
  required since auth relies on httpOnly cookies, can't pair with `"*"` origins), wired into
  `SecurityConfig` via `.cors(...)`.
- Hit a startup failure: `Parameter 2 of method filterChain ... required a single bean, but 2
  were found` — Spring Boot's auto-configured `mvcHandlerMappingIntrospector` bean also
  implements `CorsConfigurationSource`, and without the `-parameters` compiler flag Spring
  couldn't disambiguate by parameter name. Fixed with an explicit
  `@Qualifier("corsConfigurationSource")`.
- Verified: preflight + actual requests from `http://localhost:3000` get proper
  `Access-Control-Allow-Origin/-Credentials` headers; a random external origin gets 403 with no
  CORS headers. Equivalent to `CorsConfiguration.cs`, minus the `*.quocdk.id.vn` production
  pattern (noted as a follow-up for when it's actually deployed).

## GET /api/v1/users/me

- Added `dto/response/CurrentUserResponse.java` (`id`, `name`, `phone`, `email`, `avatar`,
  `role`, `isCompanyActive` — the last always `null` until `Company` is ported, mirroring the
  `user.Role == UserRole.HR ? user.Company?.Status : null` ternary in `UserUseCase.cs`).
- `UserService.getCurrentUser(UUID)` throws `NoSuchElementException` (→ 404) if missing/deleted.
- Controller pulls the user id straight off the JWT via `@AuthenticationPrincipal UserPrincipal`
  — no DB round trip just to get the id.
- Added a `cookieAuth` OpenAPI security scheme (`config/OpenApiConfig.java`) so Swagger correctly
  documents this and future authenticated endpoints.

## Role string mismatch fix

- `UserRole` enum was serializing as `"ADMIN"`/`"HR"`/`"CANDIDATE"`, but the frontend's
  `UserRole` type (and the old `.NET` `JsonStringEnumConverter` output) expects
  `"Admin"|"HR"|"Candidate"`.
- Added a `label` to each enum constant (`ADMIN("Admin")`, etc.) and switched `UserResponse`/
  `CurrentUserResponse` to use `getLabel()`. Deliberately left the JWT `"role"` claim and Spring
  Security authorities on the uppercase enum name (`ROLE_CANDIDATE` convention) — only API
  response bodies changed.

## Response-shape overhaul — the actual "why doesn't the FE work" root cause

- User reported the frontend was broken and pointed at `docs/dotnet-openapi-spec.json` for
  `/api/users/me`. Checked the spec: **every single .NET endpoint** wraps its payload in
  `ResponseBase<T>` (`CurrentUserDtoResponseBase`, `StringResponseBase`, etc.) — including
  success responses, not just errors. The Java backend only wrapped errors; success endpoints
  returned raw DTOs directly, so `response.data.data` on the frontend was `undefined`.
- Fixed `ApiResponse<T>`: removed `@JsonInclude(NON_NULL)` (the .NET side serializes null
  fields explicitly, e.g. `"data": null`, rather than omitting them) and added
  `success(data)`/`message(msg)` factories mirroring the `ResponseBase<T>(data)` /
  `ResponseBase<T>(message)` constructors.
- Rewrote every `AuthController` endpoint to return `ApiResponse<String>` — message only,
  `data: null` — matching `AuthController.cs` exactly (login/google/refresh/logout/forgot/reset
  never put the user profile in the body; the frontend is expected to fetch it separately via
  `/users/me`).
- Rewrote `UserController`: `register` → `ApiResponse<String>` message-only **at HTTP 200, not
  201** (.NET never uses 201 anywhere in this controller); `/me` → `ApiResponse<CurrentUserResponse>`
  with the profile in `data`.
- Deleted the now-unused `MessageResponse` DTO (superseded by `ApiResponse<String>`).
- Verified live against the real flow that every response byte-for-byte matches the shape the
  frontend expects, including `"errorCode": null` / `"data": null` actually appearing in the
  JSON rather than being omitted.

## Open items / possible next steps

- `UserController` is still missing `GET /` (list users), `PUT /me` (update), `DELETE /{id}`,
  `POST /` (admin create), `POST /avatar` — all present in the old `UserController.cs` but not
  ported yet.
- Company/Job/Cv entities and relationships still not ported (blocks `isCompanyActive` ever
  being non-null, and blocks most of the other 80-odd endpoints in
  `docs/dotnet-openapi-spec.json`).
- `CorsConfig` only allows localhost — add the production domain pattern once there's an actual
  deployment target.
- Every other controller in the old backend (Admin, Company, Job, Cv, HR*, Notification,
  Feedback, Chat/Hubs, TalentSearch) still needs the same "wrap every response in ApiResponse"
  treatment from day one — worth keeping in mind so this class of bug doesn't recur per
  controller.
- Consider whether `ApiResponse.success(...)`/`.message(...)` should become the *only* way
  controllers build success responses (e.g. a small base controller helper) to make the
  "every endpoint wraps in ResponseBase" invariant harder to accidentally violate again.
