package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.entity.Company;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyCardResponse {

    private UUID id;
    private String name;
    private String slug;
    private String logoUrl;
    private String coverPhotoUrl;
    private String companyType;
    private String teamSize;
    private String country;
    private int openingVacancies;
    private int numberOfFollowers;

    public static CompanyCardResponse from(Company company, int openingVacancies) {
        return CompanyCardResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .slug(company.getSlug())
                .logoUrl(company.getLogoUrl())
                .coverPhotoUrl(company.getCoverPhotoUrl())
                .companyType(company.getCompanyType())
                .teamSize(company.getTeamSize())
                .country(company.getCountry())
                .openingVacancies(openingVacancies)
                .numberOfFollowers(0)
                .build();
    }
}
