# service

Tầng nghiệp vụ (Business layer) — tương đương `UseCase/` + `Service/` bên .NET cũ.

- Đặt interface trực tiếp trong `service/` (ví dụ `JobService.java`), implementation trong `service/impl/`
  (ví dụ `impl/JobServiceImpl.java`).
- Đây là nơi chứa business logic thật sự: transaction (`@Transactional`), gọi nhiều repository,
  gọi sang `messaging` để bắn message qua RabbitMQ, gọi `mapper` để chuyển Entity ↔ DTO.
- Controller chỉ gọi service, không gọi thẳng repository.
