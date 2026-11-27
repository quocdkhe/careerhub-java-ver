package id.vn.quocdk.careerhub.dto.response;

import java.time.Instant;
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
public class ApplicationResultResponse {
    private UUID id;
    private UUID jobId;
    private UUID resumeId;
    private String email;
    private String name;
    private String phone;
    private String coverLetter;
    private String status;
    private Instant appliedAt;
}
