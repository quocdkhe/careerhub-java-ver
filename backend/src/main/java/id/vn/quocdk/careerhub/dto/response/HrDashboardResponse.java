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
public class HrDashboardResponse {

    private RangeDto range;
    private SummaryDto summary;
    private List<TrendPointDto> applicationTrend;
    private List<StatusSliceDto> statusBreakdown;
    private List<TopJobDto> topJobs;
    private List<RecentApplicationDto> recentApplications;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RangeDto {
        private Instant from;
        private Instant to;
        private String granularity;
        private UUID jobId;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SummaryDto {
        private int activeJobs;
        private BigDecimal activeJobsDelta;
        private int totalApplications;
        private BigDecimal totalApplicationsDelta;
        private int pendingApplications;
        private BigDecimal pendingApplicationsDelta;
        private BigDecimal averageMatchScore;
        private BigDecimal averageMatchScoreDelta;
        private BigDecimal acceptanceRate;
        private BigDecimal acceptanceRateDelta;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrendPointDto {
        private String label;
        private Instant bucketStart;
        private int applications;
        private int accepted;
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
    public static class TopJobDto {
        private UUID id;
        private String title;
        private String slug;
        private int applicationCount;
        private BigDecimal averageMatchScore;

        @JsonProperty("isOpen")
        private boolean isOpen;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentApplicationDto {
        private UUID applicationId;
        private String candidateName;
        private String email;
        private String jobTitle;
        private Instant appliedAt;
        private String status;
        private BigDecimal matchScore;
    }
}
