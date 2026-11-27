package id.vn.quocdk.careerhub.dto.response;

import java.util.List;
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
public class CompanyDetailsResponse {

    private UUID id;
    private String name;
    private String websiteUrl;
    private String country;
    private String companyType;
    private String logoUrl;
    private String coverPhotoUrl;
    private String overview;
    private String benefits;
    private List<String> teamPhotoUrls;
    private String teamSize;
    private String slug;
    private List<CompanyBranchResponse> companyBranches;
}
