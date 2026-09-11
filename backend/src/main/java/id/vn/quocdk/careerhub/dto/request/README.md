# dto/request

DTO cho dữ liệu client gửi lên (body của POST/PUT/PATCH, hoặc query phức tạp).

Ví dụ: `CreateJobRequest`, `UpdateCandidateProfileRequest`, `LoginRequest`.
Luôn gắn annotation validate (`jakarta.validation.constraints.*`) và để Controller validate bằng `@Valid`.
