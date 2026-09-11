# exception

Custom business exceptions + centralized error handling.

- `<Type>Exception.java` — e.g. `ResourceNotFoundException`, `DuplicateEmailException` (usually extend
  `RuntimeException`).
- `GlobalExceptionHandler.java` — uses `@RestControllerAdvice` + `@ExceptionHandler` to catch exceptions
  and return a standardized error response (status code, message, timestamp). Equivalent to
  `ExceptionMiddleware.cs` in the old .NET backend.

Controllers/services just `throw` business exceptions — no ad-hoc try/catch to format responses in each
place.
