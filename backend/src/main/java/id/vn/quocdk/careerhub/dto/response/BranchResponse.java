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
 * Equivalent to BranchDto.cs (JobHunter.Service.DTOs.Company) in the old .NET backend.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Branch id + name")
public class BranchResponse {

    private UUID id;
    private String name;

    public static BranchResponse from(CompanyBranch branch) {
        return BranchResponse.builder()
                .id(branch.getId())
                .name(branch.getName() == null ? "" : branch.getName())
                .build();
    }
}
