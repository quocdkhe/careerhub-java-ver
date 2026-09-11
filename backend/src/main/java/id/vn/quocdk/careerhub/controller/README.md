# controller

Presentation layer — equivalent to `Controllers/` in the old .NET backend.

Only receives requests, validates (`@Valid`), delegates to `service`, and returns `ResponseEntity<...>`.
**No** business logic here — that belongs in `service`.

Naming convention: `<Resource>Controller.java`, e.g. `JobController.java`, `CandidateController.java`.
Each controller maps to one REST resource (`/api/jobs`, `/api/candidates`...).
