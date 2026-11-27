package id.vn.quocdk.careerhub.dto.response;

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
public class ApplicationDetailResponse {

    private UUID applicationId;
    private String candidateName;
    private String phone;
    private String email;
    private String coverLetter;
    private String status;
    private String fileUrl;
    private String candidateLocation;
    private String candidateEducation;
    private Object score;
}
