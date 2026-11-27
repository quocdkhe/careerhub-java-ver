package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.RangeDto;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.RecentApplicationDto;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.StatusSliceDto;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.SummaryDto;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.TopJobDto;
import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse.TrendPointDto;
import id.vn.quocdk.careerhub.entity.Application;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.exception.UnauthorizedAccessException;
import id.vn.quocdk.careerhub.repository.JobRepository;
import id.vn.quocdk.careerhub.repository.UserRepository;
import id.vn.quocdk.careerhub.service.HrDashboardService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import id.vn.quocdk.careerhub.util.DashboardDateUtils;
import id.vn.quocdk.careerhub.util.DashboardDateUtils.DateRange;
import id.vn.quocdk.careerhub.util.DashboardDateUtils.Granularity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HrDashboardServiceImpl implements HrDashboardService {

    private static final int TOP_JOBS_LIMIT = 5;
    private static final int RECENT_APPLICATIONS_LIMIT = 6;

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final EntityManager entityManager;

    public HrDashboardServiceImpl(
            UserRepository userRepository,
            JobRepository jobRepository,
            EntityManager entityManager) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.entityManager = entityManager;
    }

    @Override
    @Transactional(readOnly = true)
    public HrDashboardResponse getDashboard(UUID userId, String from, String to, UUID jobId) {
        Instant now = Instant.now();
        DateRange range = DashboardDateUtils.resolveRange(from, to, now);
        Instant rangeFrom = range.from();
        Instant toExclusive = range.toExclusive();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng"));
        if (user.getCompany() == null) {
            throw new UnauthorizedAccessException("Tài khoản HR chưa được liên kết với công ty");
        }
        UUID companyId = user.getCompany().getId();

        if (jobId != null) {
            boolean owned = jobRepository.findById(jobId)
                    .map(j -> j.getCompany().getId().equals(companyId))
                    .orElse(false);
            if (!owned) {
                throw new NoSuchElementException("Không tìm thấy công việc");
            }
        }

        Instant toEffective = toExclusive.isAfter(now) ? now : toExclusive;
        if (toEffective.isBefore(rangeFrom)) {
            toEffective = rangeFrom;
        }

        Duration span = Duration.between(rangeFrom, toEffective);
        Instant previousFrom = rangeFrom.minus(span);
        Granularity granularity = DashboardDateUtils.selectGranularity(rangeFrom, toExclusive);

        int activeJobsCurrent = countActiveJobsAt(companyId, jobId, toEffective);
        int activeJobsPrevious = countActiveJobsAt(companyId, jobId, rangeFrom);

        AppAggregates agg = getApplicationAggregates(companyId, jobId, rangeFrom, toEffective, previousFrom, rangeFrom);
        List<Object[]> trendRows = getTrendRows(companyId, jobId, rangeFrom, toEffective);
        Map<String, Integer> statusCounts = getStatusCounts(companyId, jobId, rangeFrom, toEffective);
        List<TopJobDto> topJobs = getTopJobs(companyId, jobId, rangeFrom, toEffective);
        List<RecentApplicationDto> recentApps = getRecentApplications(companyId, jobId, rangeFrom, toEffective);

        return HrDashboardResponse.builder()
                .range(RangeDto.builder()
                        .from(rangeFrom)
                        .to(DashboardDateUtils.addBuckets(toExclusive, Granularity.Day, -1))
                        .granularity(granularity.name())
                        .jobId(jobId)
                        .build())
                .summary(buildSummary(agg, activeJobsCurrent, activeJobsPrevious))
                .applicationTrend(buildTrend(rangeFrom, toExclusive, granularity, trendRows))
                .statusBreakdown(buildStatusBreakdown(statusCounts))
                .topJobs(topJobs)
                .recentApplications(recentApps)
                .build();
    }

    private int countActiveJobsAt(UUID companyId, UUID jobId, Instant instant) {
        String jpql = """
                SELECT COUNT(j.id) FROM Job j
                WHERE j.company.id = :companyId
                  AND (j.createdAt IS NULL OR j.createdAt <= :instant)
                  AND (j.expiredAt IS NULL OR j.expiredAt > :instant)
                """ + (jobId != null ? " AND j.id = :jobId" : "");
        TypedQuery<Long> q = entityManager.createQuery(jpql, Long.class)
                .setParameter("companyId", companyId)
                .setParameter("instant", instant);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }
        return q.getSingleResult().intValue();
    }

    private record AppAggregates(
            long currentTotal, long currentPending, long currentRejected, long currentAccepted, BigDecimal currentAvg,
            long previousTotal, long previousPending, long previousRejected, long previousAccepted, BigDecimal previousAvg) {}

    private AppAggregates getApplicationAggregates(
            UUID companyId, UUID jobId, Instant from, Instant to, Instant prevFrom, Instant prevTo) {
        String jpql = """
                SELECT
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to AND a.status IS NULL THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to AND a.status = 'NotMatched' THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to AND a.status = 'Matched' THEN 1 ELSE 0 END), 0),
                    AVG(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to THEN a.matchScore ELSE NULL END),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo AND a.status IS NULL THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo AND a.status = 'NotMatched' THEN 1 ELSE 0 END), 0),
                    COALESCE(SUM(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo AND a.status = 'Matched' THEN 1 ELSE 0 END), 0),
                    AVG(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo THEN a.matchScore ELSE NULL END)
                FROM Application a
                WHERE a.job.company.id = :companyId
                """ + (jobId != null ? " AND a.job.id = :jobId" : "");

        TypedQuery<Object[]> q = entityManager.createQuery(jpql, Object[].class)
                .setParameter("companyId", companyId)
                .setParameter("from", from)
                .setParameter("to", to)
                .setParameter("prevFrom", prevFrom)
                .setParameter("prevTo", prevTo);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }

        Object[] row = q.getSingleResult();
        return new AppAggregates(
                ((Number) row[0]).longValue(),
                ((Number) row[1]).longValue(),
                ((Number) row[2]).longValue(),
                ((Number) row[3]).longValue(),
                toBigDecimal(row[4]),
                ((Number) row[5]).longValue(),
                ((Number) row[6]).longValue(),
                ((Number) row[7]).longValue(),
                ((Number) row[8]).longValue(),
                toBigDecimal(row[9]));
    }

    private List<Object[]> getTrendRows(UUID companyId, UUID jobId, Instant from, Instant to) {
        String jpql = """
                SELECT a.appliedAt, a.status
                FROM Application a
                WHERE a.job.company.id = :companyId
                  AND a.appliedAt IS NOT NULL AND a.appliedAt >= :from AND a.appliedAt < :to
                """ + (jobId != null ? " AND a.job.id = :jobId" : "");
        TypedQuery<Object[]> q = entityManager.createQuery(jpql, Object[].class)
                .setParameter("companyId", companyId)
                .setParameter("from", from)
                .setParameter("to", to);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }
        return q.getResultList();
    }

    private Map<String, Integer> getStatusCounts(UUID companyId, UUID jobId, Instant from, Instant to) {
        String jpql = """
                SELECT a.status, COUNT(a.id)
                FROM Application a
                WHERE a.job.company.id = :companyId
                  AND a.appliedAt >= :from AND a.appliedAt < :to
                """ + (jobId != null ? " AND a.job.id = :jobId" : "") + " GROUP BY a.status";
        TypedQuery<Object[]> q = entityManager.createQuery(jpql, Object[].class)
                .setParameter("companyId", companyId)
                .setParameter("from", from)
                .setParameter("to", to);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }
        Map<String, Integer> map = new HashMap<>();
        for (Object[] row : q.getResultList()) {
            map.put((String) row[0], ((Number) row[1]).intValue());
        }
        return map;
    }

    private List<TopJobDto> getTopJobs(UUID companyId, UUID jobId, Instant from, Instant to) {
        String jpql = """
                SELECT j.id, j.title, j.slug, COUNT(a.id), AVG(a.matchScore), j.expiredAt
                FROM Application a
                JOIN a.job j
                WHERE j.company.id = :companyId
                  AND a.appliedAt >= :from AND a.appliedAt < :to
                """ + (jobId != null ? " AND j.id = :jobId" : "") + """
                 GROUP BY j.id, j.title, j.slug, j.createdAt, j.expiredAt
                ORDER BY COUNT(a.id) DESC, j.createdAt DESC, j.id DESC
                """;
        TypedQuery<Object[]> q = entityManager.createQuery(jpql, Object[].class)
                .setParameter("companyId", companyId)
                .setParameter("from", from)
                .setParameter("to", to)
                .setMaxResults(TOP_JOBS_LIMIT);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }
        return q.getResultList().stream()
                .map(r -> {
                    Instant expiredAt = (Instant) r[5];
                    return TopJobDto.builder()
                            .id((UUID) r[0])
                            .title((String) r[1])
                            .slug((String) r[2])
                            .applicationCount(((Number) r[3]).intValue())
                            .averageMatchScore(DashboardDateUtils.round1(toBigDecimal(r[4])))
                            .isOpen(expiredAt == null || expiredAt.isAfter(to))
                            .build();
                })
                .toList();
    }

    private List<RecentApplicationDto> getRecentApplications(UUID companyId, UUID jobId, Instant from, Instant to) {
        String jpql = """
                SELECT a FROM Application a
                JOIN FETCH a.job j
                WHERE j.company.id = :companyId
                  AND a.appliedAt IS NOT NULL AND a.appliedAt >= :from AND a.appliedAt < :to
                """ + (jobId != null ? " AND j.id = :jobId" : "")
                + " ORDER BY a.appliedAt DESC, a.id DESC";
        TypedQuery<Application> q = entityManager.createQuery(jpql, Application.class)
                .setParameter("companyId", companyId)
                .setParameter("from", from)
                .setParameter("to", to)
                .setMaxResults(RECENT_APPLICATIONS_LIMIT);
        if (jobId != null) {
            q.setParameter("jobId", jobId);
        }
        return q.getResultList().stream()
                .map(a -> RecentApplicationDto.builder()
                        .applicationId(a.getId())
                        .candidateName(a.getName())
                        .email(a.getEmail())
                        .jobTitle(a.getJob().getTitle())
                        .appliedAt(a.getAppliedAt())
                        .status(a.getStatus())
                        .matchScore(a.getMatchScore())
                        .build())
                .toList();
    }

    private static SummaryDto buildSummary(AppAggregates agg, int activeJobsCurrent, int activeJobsPrevious) {
        BigDecimal currentAcc = acceptanceRate(agg.currentAccepted(), agg.currentRejected());
        BigDecimal prevAcc = acceptanceRate(agg.previousAccepted(), agg.previousRejected());
        return SummaryDto.builder()
                .activeJobs(activeJobsCurrent)
                .activeJobsDelta(DashboardDateUtils.percentDelta(activeJobsCurrent, activeJobsPrevious))
                .totalApplications((int) agg.currentTotal())
                .totalApplicationsDelta(DashboardDateUtils.percentDelta(agg.currentTotal(), agg.previousTotal()))
                .pendingApplications((int) agg.currentPending())
                .pendingApplicationsDelta(DashboardDateUtils.percentDelta(agg.currentPending(), agg.previousPending()))
                .averageMatchScore(DashboardDateUtils.round1(agg.currentAvg()))
                .averageMatchScoreDelta(DashboardDateUtils.pointDelta(agg.currentAvg(), agg.previousAvg()))
                .acceptanceRate(currentAcc)
                .acceptanceRateDelta(DashboardDateUtils.pointDelta(currentAcc, prevAcc))
                .build();
    }

    private static BigDecimal acceptanceRate(long accepted, long rejected) {
        long decided = accepted + rejected;
        if (decided == 0L) {
            return null;
        }
        return BigDecimal.valueOf(accepted)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(decided), 1, RoundingMode.HALF_UP);
    }

    private static List<StatusSliceDto> buildStatusBreakdown(Map<String, Integer> statusCounts) {
        return ApplicationStatusDisplay.DASHBOARD_ORDER.stream()
                .map(spec -> StatusSliceDto.builder()
                        .status(spec.key())
                        .label(spec.label())
                        .count(statusCounts.getOrDefault(spec.status(), 0))
                        .build())
                .toList();
    }

    private static List<TrendPointDto> buildTrend(
            Instant from, Instant toExclusive, Granularity granularity, List<Object[]> rows) {
        Instant first = DashboardDateUtils.floorToBucket(from, granularity);
        List<TrendPointDto> points = new ArrayList<>();
        for (int i = 0; i < DashboardDateUtils.MAX_TREND_BUCKETS; i++) {
            Instant start = DashboardDateUtils.addBuckets(first, granularity, i);
            if (!start.isBefore(toExclusive)) {
                break;
            }
            points.add(TrendPointDto.builder()
                    .label(DashboardDateUtils.formatBucketLabel(start, granularity))
                    .bucketStart(start)
                    .build());
        }

        for (Object[] row : rows) {
            Instant appliedAt = (Instant) row[0];
            String status = (String) row[1];
            int idx = DashboardDateUtils.bucketIndex(appliedAt, first, granularity);
            if (idx < 0 || idx >= points.size()) {
                continue;
            }
            TrendPointDto pt = points.get(idx);
            pt.setApplications(pt.getApplications() + 1);
            if ("Matched".equals(status)) {
                pt.setAccepted(pt.getAccepted() + 1);
            }
        }
        return points;
    }

    private static BigDecimal toBigDecimal(Object val) {
        if (val == null) {
            return null;
        }
        if (val instanceof BigDecimal bd) {
            return bd;
        }
        return BigDecimal.valueOf(((Number) val).doubleValue());
    }
}
