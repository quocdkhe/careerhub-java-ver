# Session notes — Sep 11, 2026

Summary of the work done in this conversation (careerhub-java-version backend refactor,
.NET → Java Spring migration).

## Context

- The FPT Capstone Project (Smart Career Platform / JobHunter / CareerHub) was originally built with
  ASP.NET Core. The user decided to refactor the backend to **Java Spring Boot**, and to move the
  synchronous REST communication between the backend and the AI scoring microservice (FastAPI) to an
  **asynchronous message queue**.
- CV updates were discussed first (see below), then the actual Java backend was scaffolded and pushed to
  GitHub, then a first API + Swagger UI were added.

## Technology decisions

- **RabbitMQ vs Kafka**: recommended RabbitMQ for backend ↔ FastAPI communication — it's a task-queue /
  job-processing use case (CV/JD scoring requests), not high-throughput event streaming, so RabbitMQ's
  simplicity, routing, and built-in retry/dead-letter support fit better than Kafka's operational
  complexity.
- **Kubernetes for deployment**: recommended k3d/minikube locally for learning purposes, using the
  official **RabbitMQ Cluster Operator** (CRD-based) rather than hand-writing a StatefulSet — good
  exposure to the Operator/CRD pattern. PostgreSQL is hosted externally on Neon, so no StatefulSet needed
  for the DB.

## JDK setup

- Installed JDK 21 in the sandbox in two steps: first via a manually downloaded Temurin tarball into
  `~/.local/jdks` (SDKMAN failed because `zip` wasn't available and there was no passwordless sudo).
- The user then installed `openjdk-21-jdk` via `apt` themselves. Since both installs were the same exact
  version, the Temurin tarball install was removed and `JAVA_HOME` was pointed at the system-managed apt
  install (`/usr/lib/jvm/java-21-openjdk-amd64`) instead, since it gets security updates automatically.

## Spring Initializr guidance

- Recommended settings for start.spring.io: Maven or Gradle-Kotlin, Java, Spring Boot 4.1.1 (stable, not
  SNAPSHOT/M1), Java 21, Group `id.vn.quocdk`, Artifact `careerhub`, Jar packaging, YAML config.
- Recommended dependencies: Web, Data JPA, PostgreSQL Driver, Security, Validation, Lombok, Actuator,
  RabbitMQ (amqp), WebSocket, Mail, Flyway, OAuth2 Client, DevTools. Noted that JWT (jjwt) and
  springdoc-openapi need to be added manually since Initializr doesn't offer them.

## Backend project scaffolding (`careerhub-java-version/backend`)

- Verified the generated Gradle project (`build.gradle.kts`, Java 21 toolchain, Spring Boot 4.1.1,
  package `id.vn.quocdk.careerhub`) builds successfully with `./gradlew build`.
- Wrote `application.properties`: PostgreSQL datasource (converted from the .NET-style connection string
  `Host=localhost;Port=5432;Database=careerhub;Username=postgres;Password=jobhunter` to a JDBC URL),
  HikariCP pool settings, JPA/Hibernate config (`ddl-auto=validate` since Flyway owns the schema), Flyway
  config, RabbitMQ config, Mail config, Jackson config, Actuator (for K8s probes), and logging levels.
  (The user later hardcoded some values and commented out a few sections themselves — left as-is per
  instructions to not silently revert user edits.)
- Created a full package structure under `id.vn.quocdk.careerhub`: `config`, `controller`, `dto/request`,
  `dto/response`, `entity`, `repository`, `service`/`service/impl`, `mapper`, `exception`,
  `security`/`security/jwt`, `messaging` (`producer`/`consumer`/`dto`), `util`, `constant` — each with a
  `README.md` explaining its role and, where relevant, cross-referencing the old .NET layer it replaces.
  All README content and code comments were written/translated in **English** per the user's request.

## GitHub repository

- Found no PDF-reading issue this time; created a new **private** GitHub repo:
  `git@github.com:quocdkhe/careerhub-java-ver.git` (the user created the empty repo on github.com,
  Claude verified SSH access and pushed).
- Before the initial commit, screened the staged diff for secrets: `scoring-service/.env` contains a real
  `GEMINI_API_KEY` but was already excluded by `scoring-service/.gitignore`; `frontend/.env` (non-secret,
  just a public Google Client ID + localhost URL) was still staged because `frontend/.gitignore` only
  excludes `.env*.local`, so it was `git rm --cached`'d and added to a new root-level `.gitignore`.
  Confirmed no `build/`, `.gradle/`, or `node_modules` were committed. Initial commit: 402 files pushed to
  `main`.

## First API + Swagger UI

- Added `org.springdoc:springdoc-openapi-starter-webmvc-ui:2.8.6` to `build.gradle.kts` — confirmed
  compatible with Spring Boot 4.1.1 / Spring Framework 7.0.9 by actually building and running the app.
- Added `config/OpenApiConfig.java` (OpenAPI title/description/version bean) and
  `config/SecurityConfig.java` (permits `/swagger-ui/**`, `/v3/api-docs/**`, `/actuator/health/**`,
  `/api/**` — everything else requires authentication; has a TODO to tighten `/api/**` once JWT is added).
- Added the first real endpoint: `GET /api/v1/ping` (`controller/PingController.java`), returning
  `dto/response/PingResponse.java`.
- `PingResponse` was first written as a Java `record`, then — per explicit request for a "proper,
  production-like" DTO — rewritten as a Lombok-annotated class (`@Getter @Setter @Builder
  @NoArgsConstructor @AllArgsConstructor`) with `@Schema` annotations for Swagger docs, plus a static
  `up()` factory method using the builder.
- Verified end-to-end by actually running the app locally (found an existing native PostgreSQL instance
  already listening on port 5432 with a matching `careerhub` DB, so no Docker container was needed) and
  curling `/api/v1/ping` and `/v3/api-docs`.
- All Vietnamese comments/descriptions across the newly added code and package READMEs were translated to
  English per the user's request, then committed and pushed (`3a47953`).

## Open items / possible next steps

- Add JWT auth (`security/jwt`) and tighten `SecurityConfig`'s `/api/**` rule.
- Add `springdoc-openapi` + JWT dependencies were noted as still missing from `build.gradle.kts` at
  scaffolding time (JWT still not added as of this summary).
- Add `frontend/.env.example` (scoring-service already has one).
- Actually deploy to Kubernetes locally (k3d/minikube + RabbitMQ Cluster Operator) before the CV claim
  needs to hold up in an interview — user has about a week.
- Consider a more deliberately designed dark theme for `docs.html` instead of the `filter: invert()`
  hack, if desired.
