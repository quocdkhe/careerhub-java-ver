# dto

Data Transfer Object — data that crosses the API boundary, **not** an Entity (avoids leaking DB
structure, avoids lazy-loading serialization errors).

- `request/` — data the client sends (`CreateJobRequest`, `LoginRequest`...), annotated with validation
  (`@NotBlank`, `@Email`...)
- `response/` — data returned to the client (`JobResponse`, `PageResponse<T>`...)

Prefer `record` (Java 17+) for immutable DTOs over class + Lombok when possible — more concise.
Entity ↔ DTO mapping lives in the `mapper` package, never mapped directly in controller/service.
