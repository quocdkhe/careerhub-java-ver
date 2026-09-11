# constant

Hằng số và enum dùng chung toàn dự án — tương đương `Constant/` (`AppConstants.cs`) và `Enums/` bên
.NET cũ.

Ví dụ: `AppConstants.java` (tên header, giá trị mặc định...), `JobStatus.java`, `ApplicationStatus.java`,
`Role.java` (enum). Enum dùng trong entity nên map bằng `@Enumerated(EnumType.STRING)` để giá trị lưu
trong DB dễ đọc, không phụ thuộc thứ tự khai báo.
