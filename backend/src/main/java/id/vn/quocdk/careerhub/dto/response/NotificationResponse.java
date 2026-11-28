package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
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
public class NotificationResponse {
    private UUID id;
    private UUID recipientId;
    private String type;
    private String title;
    private String subtitle;
    private String link;

    @JsonProperty("isRead")
    private boolean isRead;

    private Instant createdAt;
}
