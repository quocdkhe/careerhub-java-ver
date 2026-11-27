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
public class LikedJobResponse {

    private UUID id;
    private String title;
    private String companyName;
    private String logoUrl;
    private String salary;
    private String location;
    private Instant expiredAt;
    private String slug;
}
