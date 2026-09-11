# repository

Interface `JpaRepository<Entity, ID>` (Spring Data JPA) — tương đương tầng `Infrastructure/Persistence`
(Repository pattern) bên .NET cũ, nhưng Spring Data tự sinh implementation, không cần viết tay.

Quy ước đặt tên: `<Entity>Repository.java`, ví dụ `JobRepository.java`.
Query phức tạp dùng `@Query` (JPQL) hoặc derived query method (`findByStatusAndCity(...)`).
Không đặt business logic ở đây — chỉ truy vấn dữ liệu.
