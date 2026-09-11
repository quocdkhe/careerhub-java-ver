# service

Business layer — equivalent to `UseCase/` + `Service/` in the old .NET backend.

- Interfaces live directly in `service/` (e.g. `JobService.java`), implementations in `service/impl/`
  (e.g. `impl/JobServiceImpl.java`).
- This is where the real business logic lives: transactions (`@Transactional`), calling multiple
  repositories, calling into `messaging` to publish RabbitMQ messages, calling `mapper` to convert
  Entity ↔ DTO.
- Controllers only call services, never repositories directly.
