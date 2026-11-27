package id.vn.quocdk.careerhub.dto.response;

import java.util.List;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class JobDetailsResponse extends JobCardResponse {

    private UUID companyId;
    private UUID branchId;
    private UUID subcategoryId;
    private String subcategorySlug;
    private int applicants;
    private String responsibilities;
    private String requirements;
    private String benefits;
    private CompanyBranchResponse branch;
    private List<String> preferredSkills;
    private List<String> niceToHave;
}
