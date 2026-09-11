# dto

Data Transfer Object — dữ liệu đi qua API, **không** phải Entity (tránh lộ cấu trúc DB, tránh lỗi lazy-loading khi serialize).

- `request/` — dữ liệu client gửi lên (`CreateJobRequest`, `LoginRequest`...), gắn annotation validate (`@NotBlank`, `@Email`...)
- `response/` — dữ liệu trả về client (`JobResponse`, `PageResponse<T>`...)

Nên dùng `record` (Java 17+) cho DTO bất biến thay vì class + Lombok khi có thể — ngắn gọn hơn.
Việc map Entity ↔ DTO nằm ở package `mapper`, không map trực tiếp trong controller/service.
