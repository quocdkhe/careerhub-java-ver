# entity

JPA Entity — ánh xạ trực tiếp tới bảng trong PostgreSQL (`@Entity`, `@Table`).
Tương đương `Entities/` trong `JobHunter.Domain` bên .NET cũ.

Quy ước:
- Có 1 `BaseEntity` chung (id, createdAt, updatedAt, ...) để các entity khác kế thừa.
- Không đặt business logic phức tạp ở entity — entity chỉ mô tả dữ liệu và quan hệ (`@OneToMany`, `@ManyToOne`...).
- Schema thật do Flyway (`src/main/resources/db/migration`) quản lý — entity phải khớp với migration,
  không dựa vào Hibernate tự sinh bảng (`ddl-auto=validate`).
