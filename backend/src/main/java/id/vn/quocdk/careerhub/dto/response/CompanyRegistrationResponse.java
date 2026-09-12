package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to CompanyRegistrationDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Row in the admin company-registration list")
public class CompanyRegistrationResponse {

    private UUID id;
    private String hrName;
    private String phone;
    private String email;
    private String companyName;
    private String websiteUrl;
    private String status;
    private Instant createdAt;

    /** {@code hrUser} must have a non-null {@code company} (e.g. loaded via a join fetch). */
    public static CompanyRegistrationResponse from(User hrUser) {
        var company = hrUser.getCompany();
        return CompanyRegistrationResponse.builder()
                .id(company.getId())
                .hrName(hrUser.getName())
                .phone(hrUser.getPhone())
                .email(hrUser.getEmail())
                .companyName(company.getName())
                .websiteUrl(company.getWebsiteUrl())
                .status(company.isStatus() ? "approved" : "pending")
                .createdAt(company.getCreatedAt())
                .build();
    }
}
