package id.vn.quocdk.careerhub.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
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
public class AdminDashboardResponse {

    private RangeDto range;
    private SummaryDto summary;
    private List<TrendPointDto> activityTrend;
    private List<StatusSliceDto> statusBreakdown;
    private List<TopCompanyDto> topCompanies;
    private List<PendingCompanyDto> pendingCompanies;
    private List<RecentFeedbackDto> recentFeedback;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RangeDto {
        private Instant from;
        private Instant to;
        private String granularity;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatDeltaDto {
        private BigDecimal value;
        private boolean upIsGood;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryDto {
        private int totalUsers;
        private int candidateCount;
        private int hrCount;
        private StatDeltaDto usersDelta;
        private int totalCompanies;
        private int pendingCompanies;
        private StatDeltaDto companiesDelta;
        private int totalJobs;
        private int activeJobs;
        private StatDeltaDto jobsDelta;
        private int totalApplications;
        private StatDeltaDto applicationsDelta;
        private int unseenFeedback;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrendPointDto {
        private String label;
        private Instant bucketStart;
        private int newUsers;
        private int newJobs;
        private int applications;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StatusSliceDto {
        private String status;
        private String label;
        private int count;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopCompanyDto {
        private UUID id;
        private String name;
        private String slug;
        private int openingVacancies;
        private int totalApplications;

        @JsonProperty("isApproved")
        private boolean isApproved;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PendingCompanyDto {
        private UUID id;
        private String name;
        private String hrName;
        private String hrEmail;
        private Instant submittedAt;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentFeedbackDto {
        private UUID id;
        private String topic;
        private String description;
        private String email;
        private Instant createdAt;
        private boolean seen;
    }
}
