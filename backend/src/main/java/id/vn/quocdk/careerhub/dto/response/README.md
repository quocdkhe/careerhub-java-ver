# dto/response

DTO trả về cho client.

Ví dụ: `JobResponse`, `CandidateSummaryResponse`, `PageResponse<T>` (wrapper phân trang, tương đương
`PageResult.cs` bên .NET cũ), `ApiResponse<T>` (wrapper chuẩn hóa response, tương đương `ResponseBase.cs`).
Không bao giờ trả trực tiếp Entity ra ngoài API.
