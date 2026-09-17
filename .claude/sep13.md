# Session notes — Sep 13, 2026

Summary of the work done in this conversation (careerhub-java-version backend: reintroduced the
`-parameters` javac fix, diagnosed a stale-IDE-compiler-cache trap, hid the refresh/logout cookie
param in Swagger, fixed a second `lower(bytea)` search-query bug, added `is_delete = false` to the
user search query, re-added the 401-vs-403 entry-point/access-denied-handler split (this time
verified to actually fix the frontend refresh flow), and ported HrCompanyController.cs in full).

## Context

Continuation of the .NET → Java Spring Boot migration (careerhub-java-version/backend). Prior
sessions: sep11.md scaffolded the project; sep12.md built the auth module, response-shape
overhaul, AdminController, and left several unresolved bugs — most importantly an
unidentified "/admin page stuck" bug, after two candidate fixes (the `-parameters` compiler
flag, and a custom 401/403 entry point) were both reverted because neither alone fixed the
reported symptom.

## `-parameters` compiler flag — reintroduced, and the stale-cache trap

- User hit the exact reverted bug from sep12.md: `GET /api/v1/admin/company-registrations?page=1&limit=10`
  400ing with *"Name for argument of type [int] not specified... compiler uses the
  '-parameters' flag."* Re-added `tasks.withType<JavaCompile> { options.compilerArgs.add("-parameters") }`
  to `build.gradle.kts`. Verified via a full rebuild + restart that the endpoint now reaches
  Spring Security's auth check (403, not the 400 reflection error) instead.
- User then reported Swagger UI still showed `arg0`/`arg1` instead of `page`/`limit` after a
  right-click "reload" on `build.gradle.kts`. Root cause found via `javap`: the VS Code Java
  extension compiles to its **own** output dir (`bin/main`, no `MethodParameters` attribute)
  completely separate from Gradle's `build/classes` (which did have it after the Gradle
  rebuild) — a plain Gradle reload doesn't force the language server to recompile
  already-compiled classes. Fix: `rm -rf bin/` + `Java: Clean Java Language Server Workspace`
  in VS Code (Command Palette) to force a fresh IDE-side compile.
- Lesson for future sessions: **two separate compiler outputs exist for this project**
  (`build/classes/java/main` via Gradle, `bin/main` via the VS Code Java extension) and they
  can silently disagree. When "the fix didn't take" after an edit + restart, check which
  classes are actually loaded before assuming the fix is wrong.

## `/auth/refresh` and `/auth/logout` — hid the cookie param in Swagger

- User reported "/auth/refresh doesn't require a refresh token" as if it were a bug. On
  inspection the behavior was already correct — `@CookieValue(required = false)` already reads
  `refresh_token` from the httpOnly cookie automatically, no manual client input needed.
- Asked the user to clarify scope (AskUserQuestion); confirmed the actual complaint was that
  Swagger UI showed a manual cookie-input field, which is misleading since browsers send
  httpOnly cookies automatically and Swagger can't read them anyway.
- Fix: added `@Parameter(hidden = true)` (io.swagger.v3.oas.annotations.Parameter) to the
  `refreshToken` param on both `/auth/refresh` and `/auth/logout`, plus a clarifying
  `description` on `/refresh`. Docs-only change, no behavior change.

## `UserRepository.search` — second `lower(bytea)` bug, then `is_delete` filter

- User hit `GET /api/v1/users?page=1&pageSize=10` 500ing with
  `function lower(bytea) does not exist` — the pre-existing bug #4 from sep12.md's leftover
  list. First fix: `cast(:search as string) is null` on the first occurrence of `:search`.
  Verified via rebuild+restart — but the **same error recurred** on a fresh run, this time at
  a different SQL position.
- Root cause (second pass): the query used `:search` as **three separate bind parameters**
  (once in the `is null` check, twice inside `concat('%', :search, '%')` for name/email) —
  only the first had an explicit cast, so the other two still defaulted to `bytea` in
  Postgres. Fixed by casting **every** occurrence:
  `cast(:search as string) is null or lower(u.name) like lower(concat('%', cast(:search as string), '%')) or ...`.
  Verified live (null search, and `search=a`) with no errors logged.
- User then asked to also exclude soft-deleted users from this query. Added
  `u.isDelete = false` as a top-level `AND`, parenthesizing the existing search-OR clause so
  precedence is correct. Verified live: promoted a test user to ADMIN, confirmed `GET /users`
  excludes the two `is_delete = true` rows in the DB (`totalCount` reflects the filter too),
  and confirmed `search=user` (which matches a soft-deleted `user@example.com`) now returns
  zero results. Test role change reverted afterward.

## 401-vs-403 split — reintroduced and this time verified to fix the actual FE bug

- User asked why the frontend (`api.ts`'s axios response interceptor) never triggers its
  silent-refresh-and-retry flow on a missing/expired access token. Diagnosis: the interceptor
  only retries on `status === 401 && !hasMessage`, but Spring Security's default behavior
  (active since sep12.md's revert) returns a bare **403** with an empty body for *every*
  unauthenticated/unauthorized case — never 401 — so the condition never matches.
- Re-added the entry-point/access-denied-handler split from sep12.md, this time with a key
  difference: `JwtAuthenticationEntryPoint` (missing/invalid/expired token → 401) writes a
  hand-built JSON body with **`"message": null`** explicitly, specifically so it satisfies the
  frontend's `!hasMessage` check and triggers the refresh. `JwtAccessDeniedHandler` (valid
  token, wrong role → 403) writes a real message, since the frontend never attempts a retry on
  403 anyway. Both write plain JSON strings by hand (no `ObjectMapper` bean injection) to avoid
  the Jackson 2/3 ambiguity noted in sep12.md, and both set `response.setCharacterEncoding("UTF-8")`
  explicitly after a first pass revealed the Vietnamese 403 message was mangled by the
  servlet's default ISO-8859-1 encoding.
- Verified live, all 5 cases: no cookie → 401 `message:null`; garbage/expired cookie → 401
  `message:null`; valid token wrong role → 403 with readable Vietnamese message; valid token
  correct role → 200; wrong password on `/auth/login` → 401 **with** a message (so the
  frontend correctly does *not* retry a bad-password login as if it were session expiry).
  Also verified the **full loop**: cleared `access_token`, kept `refresh_token`, called
  `/auth/refresh` (succeeded), retried the originally-failing request (succeeded) — exactly
  the sequence `api.ts` performs.
- This resolves the frontend-visible symptom that motivated the original sep12.md "admin page
  stuck" investigation, though it's not confirmed to be the *complete* explanation of that
  original bug report (see Open items below).

## HrCompanyController.cs ported in full

Ported the whole HR self-service company stack (`HrCompanyController.cs` +
`HrCompanyUseCase.cs` + `HrCompanyRepository.cs` + all associated DTOs) — HR-only, mounted at
`/api/v1/hr/company/**`, gated on `ROLE_HR` in `SecurityConfig`.

- **New migration** `V3__hr_company_branches.sql`: `companies.team_photo_urls` (TEXT, JSON
  array of URLs — avoids a jsonb Hibernate type dependency for one column) + new
  `company_branches` table (`company_id` FK, `name`/`address`/`city`/`city_slug`).
- **New entity** `CompanyBranch.java` (Jobs collection left out — Job isn't ported yet).
- **New repository** `CompanyBranchRepository` (`findByCompanyIdOrderByNameAsc`,
  `findByIdAndCompanyId`).
- **New DTOs**: `EditBrandingRequest`, `EditGeneralRequest`, `CreateBranchRequest` (requests);
  `BrandingResponse`, `GeneralResponse`, `BranchResponse`, `BranchDetailResponse` (responses).
- **`FileService`/`FileServiceImpl`** extended with `uploadMultipleFiles` (best-effort parallel
  upload via a bounded `ExecutorService`, matching the old `Parallel.ForEachAsync` semantics —
  skips and logs individual failures rather than failing the whole batch) and `deleteFile`.
- **New service** `HrCompanyService`/`HrCompanyServiceImpl`: team photo add/delete (JSON
  array stored as text, (de)serialized with a locally-instantiated `ObjectMapper` — deliberately
  **not** an injected bean, to sidestep the same Jackson 2/3 ambiguity noted above), branding
  get/update, logo/cover/ERC file replace (deletes the old S3 object on successful replace,
  matching the old backend), general info get/update, branch list (two variants — see below),
  branch create/update/delete.
- **New controller** `HrCompanyController` — one-to-one with the old routes
  (`/branding/team-images`, `/branding`, `/logo`, `/cover-image`, `/erc`, `/general`,
  `/branch/getbyUid`, `/branches`, `/branch`, `/branch/{id}`).
- Faithfully preserved two old-backend quirks rather than "fixing" them:
  - `GET /branch/getbyUid` throws 404 "Branches not found" when the company has zero branches,
    while `GET /branches` returns an empty list for the same case — this asymmetry exists in
    the original C# and was intentionally kept as-is.
  - `UpdateGeneralInfoAsync` overwrites every field unconditionally (even with null), unlike
    branding's implicit null-coalescing-style update — matched exactly, not normalized.
- Left a `TODO` in `deleteBranch()`: the old backend also blocks deleting a branch that has
  jobs posted at it; skipped since `Job` isn't ported to this Java backend yet.
- Verified live end-to-end (temporarily promoted a test user to HR + assigned an existing
  company in the DB, reverted after): get/update general info, get/update branding, full
  branch CRUD (create/list-both-variants/update/delete/404-on-missing), `@NotBlank` validation
  on branch fields, and role enforcement (a candidate hitting `/hr/company/**` correctly gets
  the new 403 handler's response).

## Confirmed fixed (user verified in the browser, end of session)

- **The original "/admin page stuck" bug from sep12.md is resolved.** The user confirmed the
  admin page now works correctly in the browser with both the `-parameters` compiler flag and
  the 401-vs-403 entry-point/access-denied-handler split back in place. This closes the
  leftover item that had survived two earlier (reverted) fix attempts in sep12.md — the
  combination of both fixes together was the full explanation, not either one alone.
- **The frontend silent-refresh flow is confirmed working end-to-end in the browser** (not just
  via curl in this session) — token expiry now correctly triggers `/auth/refresh` and a retry
  instead of leaving the UI stuck.

## Open items / possible next steps

1. `HrCompanyController`'s `deleteBranch` doesn't block deletion when jobs exist at that branch
   (old backend does) — deferred until `Job` is ported.
2. Company/Job/Cv relationships still incomplete — `isCompanyActive` in `CurrentUserResponse`
   still stays `null` forever (carried over from sep12.md, unchanged this session).
3. `CorsConfig` still localhost-only — add the production domain pattern before any real
   deployment (carried over from sep12.md, unchanged this session).
4. Two separate compiler-output directories (`build/classes` via Gradle, `bin/main` via the VS
   Code Java extension) can silently disagree after a source or `build.gradle.kts` change —
   worth remembering as a recurring trap, documented above.
