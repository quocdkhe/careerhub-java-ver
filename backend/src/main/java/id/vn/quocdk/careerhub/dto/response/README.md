# dto/response

DTOs returned to the client.

Examples: `JobResponse`, `CandidateSummaryResponse`, `PageResponse<T>` (pagination wrapper, equivalent
to `PageResult.cs` in the old .NET backend), `ApiResponse<T>` (standardized response wrapper, equivalent
to `ResponseBase.cs`).
Never return an Entity directly from the API.
