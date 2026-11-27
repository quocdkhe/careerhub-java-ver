package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.entity.CompanyBranch;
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
public class CompanyBranchResponse {

    private UUID id;
    private UUID companyId;
    private String name;
    private String address;
    private String city;
    private String citySlug;

    public static CompanyBranchResponse from(CompanyBranch branch) {
        return CompanyBranchResponse.builder()
                .id(branch.getId())
                .companyId(branch.getCompany().getId())
                .name(branch.getName())
                .address(branch.getAddress())
                .city(branch.getCity())
                .citySlug(branch.getCitySlug())
                .build();
    }
}
