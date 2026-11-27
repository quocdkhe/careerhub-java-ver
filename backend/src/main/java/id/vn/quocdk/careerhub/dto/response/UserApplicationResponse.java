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
public class UserApplicationResponse {

    private UUID id;
    private String title;
    private UUID companyId;
    private String companyName;
    private String logoUrl;
    private Instant appliedAt;
    private String cvName;
    private String status;
    private String slug;
    private UUID cvId;
    private String cvUrl;
}
