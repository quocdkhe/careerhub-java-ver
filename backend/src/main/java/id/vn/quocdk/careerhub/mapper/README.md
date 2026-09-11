# mapper

Chuyển đổi Entity ↔ DTO, tách riêng khỏi service để service không lẫn lộn logic mapping với business logic.

Có thể viết tay (class `@Component` với method `toResponse(Entity e)`, `toEntity(Request r)`...)
hoặc dùng MapStruct (`@Mapper(componentModel = "spring")`) để tự sinh code, tránh boilerplate khi
số lượng field/entity tăng lên.
