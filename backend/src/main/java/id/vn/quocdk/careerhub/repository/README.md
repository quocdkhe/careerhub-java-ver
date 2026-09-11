# repository

`JpaRepository<Entity, ID>` interfaces (Spring Data JPA) — equivalent to the `Infrastructure/Persistence`
layer (Repository pattern) in the old .NET backend, except Spring Data generates the implementation
automatically, no hand-written code needed.

Naming convention: `<Entity>Repository.java`, e.g. `JobRepository.java`.
Complex queries use `@Query` (JPQL) or derived query methods (`findByStatusAndCity(...)`).
No business logic here — data access only.
