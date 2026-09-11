# exception

Exception nghiệp vụ tùy chỉnh + xử lý lỗi tập trung.

- `<Loai>Exception.java` — ví dụ `ResourceNotFoundException`, `DuplicateEmailException` (thường kế thừa
  `RuntimeException`).
- `GlobalExceptionHandler.java` — dùng `@RestControllerAdvice` + `@ExceptionHandler` để bắt exception,
  trả về response lỗi chuẩn hóa (status code, message, timestamp). Tương đương `ExceptionMiddleware.cs`
  bên .NET cũ.

Controller/Service chỉ `throw` exception nghiệp vụ, không tự try/catch để format response ở từng chỗ.
