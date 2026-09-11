# constant

Shared constants and enums used across the project — equivalent to `Constant/` (`AppConstants.cs`) and
`Enums/` in the old .NET backend.

Examples: `AppConstants.java` (header names, default values...), `JobStatus.java`,
`ApplicationStatus.java`, `Role.java` (enum). Enums used in entities should be mapped with
`@Enumerated(EnumType.STRING)` so the stored DB value stays readable and independent of declaration
order.
