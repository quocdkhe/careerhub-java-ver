# dto/request

DTOs for data the client sends (POST/PUT/PATCH body, or complex query params).

Examples: `CreateJobRequest`, `UpdateCandidateProfileRequest`, `LoginRequest`.
Always annotate with validation (`jakarta.validation.constraints.*`) and let the controller validate via
`@Valid`.
