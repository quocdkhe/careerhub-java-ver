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
public class ConversationSummaryResponse {
    private UUID id;
    private UUID companyId;
    private String otherPartyName;
    private String companyName;
    private String otherPartyAvatar;
    private String lastMessagePreview;
    private Instant lastMessageAt;
    private boolean hasUnread;
}
