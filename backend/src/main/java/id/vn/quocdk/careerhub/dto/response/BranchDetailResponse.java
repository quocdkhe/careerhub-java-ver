package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.entity.CompanyBranch;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Equivalent to BranchDetailsDto.cs (JobHunter.Service.DTOs.Company) in the old .NET
 * backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Full branch detail")
public class BranchDetailResponse {

    private UUID id;
    private String name;
    private String address;
    private String city;

    public static BranchDetailResponse from(CompanyBranch branch) {
        return BranchDetailResponse.builder()
                .id(branch.getId())
                .name(branch.getName() == null ? "" : branch.getName())
                .address(branch.getAddress() == null ? "" : branch.getAddress())
                .city(branch.getCity() == null ? "" : branch.getCity())
                .build();
    }
}
