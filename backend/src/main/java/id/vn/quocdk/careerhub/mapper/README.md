# mapper

Converts Entity ↔ DTO, kept separate from `service` so business logic doesn't get tangled with mapping
logic.

Can be hand-written (a `@Component` class with `toResponse(Entity e)`, `toEntity(Request r)`...) or use
MapStruct (`@Mapper(componentModel = "spring")`) to auto-generate the code, avoiding boilerplate as the
number of fields/entities grows.
