package id.vn.quocdk.careerhub.dto.response;

import id.vn.quocdk.careerhub.constant.JobStatus;
import java.time.Instant;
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
public class JobPostingResponse {

    private UUID id;
    private String title;
    private String slug;
    private Instant createdAt;
    private Instant expiredAt;
    private Instant updatedAt;
    private JobStatus status;
    private int applicantCount;
    private String branchName;
    private String salaryRange;
    private List<String> tags;
}
