# Session notes — Sep 12, 2026

Summary of the work done in this conversation (careerhub-java-version backend: JWT auth module,
Google login, forgot/reset password, register moved to UserController, CORS, GET /users/me,
role serialization fix, a response-shape overhaul to strictly match the .NET API contract,
AdminController + Company entity, a frontend proxy.ts role-claim bug, and a still-unresolved
"admin page stuck" bug — see the bottom of this file).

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

## (Later the same day) UserController grew, AdminController + Company shipped

By the time the work below started, `UserController`/`UserService` had already grown beyond the
morning's summary — `GET /` (list, paged/searchable), `PUT /me`, `DELETE /{id}`, `POST /`
(admin create), `POST /avatar` (via a new `FileService`/S3 upload) all exist now. Not fully
narrated turn-by-turn in this file, but present in the working tree.

### AdminController.cs ported (company registrations + tax-code lookup)

- New `entity/Company.java` (name, websiteUrl, taxCode, country, companyType, status,
  logoUrl, coverPhotoUrl, ercFileUrl, overview, benefits, teamSize, slug — branches/jobs/
  team-photos deferred) + `company` (`@ManyToOne`) added to `User.java`.
- `V2__company.sql`: `companies` table + `users.company_id` FK.
- `VietQrBusinessService`/`impl` — real unauthenticated call to `api.vietqr.io`'s business
  lookup via `RestClient` (confirmed no API key needed, matches the old `VietQrBusinessService.cs`
  exactly); 429→`TooManyRequestsException`, 404→`NoSuchElementException`.
- `AdminCompanyService`/`impl` — registrations list (paged, `pending`/`approved` filter via
  `UserRepository.findCompanyRegistrations`, since an HR user's `company` *is* the
  "registration", same modeling as `AdminCompanyRepository.cs`), detail, approve (flips
  `company.status`, best-effort approval email), direct HR+company creation (slug via a ported
  `SlugGenerator`), tax-code passthrough.
- `AdminController` — `/api/v1/admin/**`, gated on `ROLE_ADMIN` in `SecurityConfig`.
- Bug found+fixed: `MissingServletRequestParameterException` / `MethodArgumentTypeMismatchException`
  (missing `?taxCode=`, non-UUID path variable) fell through the catch-all to a generic 500 —
  added explicit handlers so both correctly 400 now.
- Verified live end-to-end incl. a **real** VietQR lookup (Vietcombank's tax code returned
  actual business data).

### Frontend: notification bell — added SignalR, then explicitly told to remove it

- First pass wrongly added a SignalR-flavored "lazy fetch + `onNotification` push" layer to
  the bell (`use-notification-hub.ts` gained an `onNotification` callback). **Corrected**: the
  Java backend has no SignalR hub at all, so this was reverted in full — `use-notification-hub.ts`
  restored to its original state (it's still legitimately used elsewhere, by chat pages/HR
  layout, untouched). The bell (`NotificationBell` in `nav-user.tsx`) now does exactly: click →
  `useNotifications(1, 10, { enabled: open })` → render, nothing else. `useNotifications` keeping
  its `{ enabled }` option is the one bit that stuck, since "fetch only when the bell opens" was
  the actual ask both times.

### Frontend: `/admin` redirect bug — proxy.ts read the wrong JWT claim

- Reported symptom: `/users/me` confirmed `role: "Admin"`, but visiting `/admin` still bounced
  to `/`.
- Root cause: `proxy.ts` decoded the JWT expecting .NET's old claim key
  (`http://schemas.microsoft.com/ws/2008/06/identity/claims/role`, value `"Admin"`). The Java
  `JwtService` puts the role under a plain `"role"` claim, valued `"ADMIN"` (uppercase —
  deliberately kept uppercase in the JWT for Spring's `ROLE_*` convention, unlike the `"Admin"`
  casing used in REST response bodies via `UserRole.getLabel()`).
- Fixed: `ROLE_CLAIM = "role"`, admin check `!== "ADMIN"`. Verified by decoding a real
  Java-issued JWT with both the old and new logic (old: `null`; new: `"ADMIN"`, check passes).

### Attempted fix for "admin page stuck" — reverted, did not solve it

- Given `page`/`limit` int `@RequestParam`s on `/api/v1/admin/company-registrations` failing
  with *"Name for argument of type [int] not specified... compiler uses the '-parameters' flag"*,
  added `tasks.withType<JavaCompile> { options.compilerArgs.add("-parameters") }` to
  `build.gradle.kts`. Verified via `javap` that parameter names were embedded in bytecode, and
  that the exact failing request (`?page=1&limit=10`) then returned 200.
- Separately (suspecting the real "FE stuck" cause was an expired-token 403 the frontend's
  axios interceptor can't recover from, since it only retries `/auth/refresh` on 401, not 403 —
  and Spring Security's default fallback returns 403 for both "not authenticated" and "wrong
  role" when no custom `AuthenticationEntryPoint` is registered), added a custom
  `authenticationEntryPoint`/`accessDeniedHandler` pair to `SecurityConfig` returning proper
  401 vs 403 with `ApiResponse`-shaped bodies. Hit and fixed a real snag along the way (Spring
  Boot 4 defaults to a Jackson 3 `tools.jackson.databind.ObjectMapper`, not the classic Jackson
  2 one — injecting `com.fasterxml.jackson.databind.ObjectMapper` as a bean failed to resolve).
  Verified live: no cookie → 401, garbage/expired cookie → 401, wrong role → 403, real admin →
  200, all with correct bodies.
- **User reported this did not fix the actual problem.** Both changes were reverted at the
  user's explicit request:
  - `build.gradle.kts`: `git checkout --` back to HEAD (the `-parameters` flag is gone again —
    this **reintroduces** the verified `page`/`limit` int-binding 400 error on
    `/api/v1/admin/company-registrations` and presumably any other endpoint with a primitive
    `@RequestParam`/`@PathVariable`).
  - `SecurityConfig.java`: manually stripped just the `exceptionHandling` block/`writeJsonError`
    method (not a blind `git checkout`, since that file's diff also contained the
    `/api/v1/admin/**` → `ROLE_ADMIN` matcher from the AdminController work above — that line
    was deliberately kept, since removing it would've reopened admin endpoints to any
    authenticated user, an unrelated regression). Back to: no custom entry
    point/access-denied handler, so unauthenticated **and** wrong-role requests both 403 again.

## Leftover bugs (unresolved as of this writing)

1. **The actual "/admin page stuck" bug is still unidentified.** Confirmed NOT fully explained
   by: the proxy.ts role-claim mismatch (fixed, verified separately), the `-parameters` compiler
   flag (fixed, verified separately, then reverted), or the 401-vs-403 entry point mismatch
   (fixed, verified separately, then reverted since it "didn't work"). Next session should get
   the *exact* symptom from the user again (what does "stuck" look like — infinite spinner?
   blank page? a specific error toast? does the Network tab show the request never completing,
   completing with an unexpected body, or completing fine but the UI just not updating?) before
   guessing at more backend fixes. Worth checking the frontend's `useCompanyRegistrationsQuery`/
   loading-state handling and whether the admin page even calls the right hook/params shape.
2. **Reintroduced**: `GET /api/v1/admin/company-registrations?page=1&limit=10` (and likely other
   endpoints with primitive `@RequestParam`/`@PathVariable`, e.g. `GET /api/v1/users?page=&pageSize=`)
   will 400 again with the javac `-parameters` reflection error, since that fix was reverted.
   Re-apply `tasks.withType<JavaCompile> { options.compilerArgs.add("-parameters") }` in
   `build.gradle.kts` if/when this comes back up — it was a real, narrowly-scoped fix.
3. **Reintroduced**: unauthenticated and wrong-role requests on protected routes both return
   403 (not 401 for "no/invalid token" vs 403 for "wrong role"), since the custom
   entry-point/access-denied-handler was reverted. If the frontend's axios 401-triggered
   refresh-retry logic (`src/api/api.ts`) turns out to matter for the real bug, this is where
   to look again — but confirm the actual symptom first (see #1).
4. **Pre-existing, unrelated, not yet fixed**: `GET /api/v1/users?page=&pageSize=&search=`
   500s with `function lower(bytea) does not exist` — Hibernate/Postgres can't infer the type
   of a null `:search` JPQL parameter compared with `is null` in
   `UserRepository.search`. Needs splitting into two `@Query` variants or an explicit cast.
5. `UserController` still missing nothing structurally at this point (register/me/update/
   delete/create/avatar/list all exist) but `AdminController` only covers company registrations
   — Job/Cv/HR*/Notification/Feedback/Chat/TalentSearch controllers from the old backend are
   still unported.
6. Company/Job/Cv relationships still incomplete (`isCompanyActive` in `CurrentUserResponse`
   stays `null` forever until Company↔Job is wired up further).
7. `CorsConfig` still localhost-only — add the production domain pattern before any real
   deployment.
