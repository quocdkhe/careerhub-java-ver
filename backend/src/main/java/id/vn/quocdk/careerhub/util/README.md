# util

Hàm tiện ích thuần túy (static method), không phụ thuộc Spring context, không có state.

Ví dụ: `DateUtils.java`, `StringUtils.java` (nếu Apache Commons/Guava chưa đủ), `SlugUtils.java`.
Nếu một "util" bắt đầu cần inject bean khác thì nó nên là `@Service`/`@Component` ở package phù hợp,
không còn thuộc `util` nữa.
