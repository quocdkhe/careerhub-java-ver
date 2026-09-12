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
 * Equivalent to CompanyRegistrationDetailDto.cs (JobHunter.Service.DTOs.Company) in the old
 * .NET backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Full detail of a single company registration, for admin review")
public class CompanyRegistrationDetailResponse {

    private UUID id;
    private String hrName;
    private String phone;
    private String email;
    private String companyName;
    private String websiteUrl;
    private String taxCode;
    private String status;
    private String country;
    private String companyType;
    private String teamSize;
    private String overview;
    private String ercFileUrl;
    private Instant createdAt;

    /** {@code hrUser} must have a non-null {@code company} (e.g. loaded via a join fetch). */
    public static CompanyRegistrationDetailResponse from(User hrUser) {
        var company = hrUser.getCompany();
        return CompanyRegistrationDetailResponse.builder()
                .id(company.getId())
                .hrName(hrUser.getName())
                .phone(hrUser.getPhone())
                .email(hrUser.getEmail())
                .companyName(company.getName())
                .websiteUrl(company.getWebsiteUrl())
                .taxCode(company.getTaxCode())
                .status(company.isStatus() ? "approved" : "pending")
                .country(company.getCountry())
                .companyType(company.getCompanyType())
                .teamSize(company.getTeamSize())
                .overview(company.getOverview())
                .ercFileUrl(company.getErcFileUrl())
                .createdAt(company.getCreatedAt())
                .build();
    }
}
