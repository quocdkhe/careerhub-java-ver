# controller

Tầng trình bày (Presentation layer) — tương đương `Controllers/` bên .NET cũ.

Chỉ nhận request, validate (`@Valid`), gọi xuống `service`, trả `ResponseEntity<...>`.
**Không** chứa business logic ở đây — logic thuộc về `service`.

Quy ước đặt tên: `<Resource>Controller.java`, ví dụ `JobController.java`, `CandidateController.java`.
Mỗi controller ánh xạ 1 resource REST (`/api/jobs`, `/api/candidates`...).
