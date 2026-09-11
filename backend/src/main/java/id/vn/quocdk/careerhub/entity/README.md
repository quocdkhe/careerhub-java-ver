# entity

JPA entities — mapped directly to PostgreSQL tables (`@Entity`, `@Table`).
Equivalent to `Entities/` in `JobHunter.Domain` in the old .NET backend.

Convention:
- A shared `BaseEntity` (id, createdAt, updatedAt, ...) that other entities extend.
- No complex business logic here — entities only describe data and relationships (`@OneToMany`,
  `@ManyToOne`...).
- The real schema is managed by Flyway (`src/main/resources/db/migration`) — entities must match the
  migrations, not rely on Hibernate auto-generating tables (`ddl-auto=validate`).
