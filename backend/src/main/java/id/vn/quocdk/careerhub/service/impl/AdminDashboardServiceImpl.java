package id.vn.quocdk.careerhub.service.impl;

import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.PendingCompanyDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.RangeDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.RecentFeedbackDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.StatDeltaDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.StatusSliceDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.SummaryDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.TopCompanyDto;
import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse.TrendPointDto;
import id.vn.quocdk.careerhub.entity.Feedback;
import id.vn.quocdk.careerhub.entity.User;
import id.vn.quocdk.careerhub.entity.UserRole;
import id.vn.quocdk.careerhub.service.AdminDashboardService;
import id.vn.quocdk.careerhub.util.ApplicationStatusDisplay;
import id.vn.quocdk.careerhub.util.DashboardDateUtils;
import id.vn.quocdk.careerhub.util.DashboardDateUtils.DateRange;
import id.vn.quocdk.careerhub.util.DashboardDateUtils.Granularity;
import jakarta.persistence.EntityManager;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private static final int TOP_COMPANIES_LIMIT = 5;
    private static final int PENDING_COMPANIES_LIMIT = 5;
    private static final int RECENT_FEEDBACK_LIMIT = 5;

    private final EntityManager entityManager;

    public AdminDashboardServiceImpl(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard(String from, String to) {
        Instant now = Instant.now();
        DateRange range = DashboardDateUtils.resolveRange(from, to, now);
        Instant rangeFrom = range.from();
        Instant toExclusive = range.toExclusive();

        Instant toEffective = toExclusive.isAfter(now) ? now : toExclusive;
        if (toEffective.isBefore(rangeFrom)) {
            toEffective = rangeFrom;
        }

        Duration span = Duration.between(rangeFrom, toEffective);
        Instant previousFrom = rangeFrom.minus(span);
        Granularity granularity = DashboardDateUtils.selectGranularity(rangeFrom, toExclusive);

        EntityCounts current = getEntityCountsAt(toEffective);
        EntityCounts previous = getEntityCountsAt(rangeFrom);
        int activeJobs = countActiveJobsAt(toEffective);
        int pendingCompanies = countPendingCompanies();
        int unseenFeedback = countUnseenFeedback();

        long[] appAgg = getApplicationAggregates(rangeFrom, toEffective, previousFrom, rangeFrom);
        Map<String, Integer> statusCounts = getStatusCounts(rangeFrom, toEffective);

        List<Instant> userTs = getTimestamps(
                "SELECT u.createdAt FROM User u WHERE u.isDelete = false AND u.createdAt IS NOT NULL AND u.createdAt >= :from AND u.createdAt < :to",
                rangeFrom, toEffective);
        List<Instant> jobTs = getTimestamps(
                "SELECT j.createdAt FROM Job j WHERE j.createdAt IS NOT NULL AND j.createdAt >= :from AND j.createdAt < :to",
                rangeFrom, toEffective);
        List<Instant> appTs = getTimestamps(
                "SELECT a.appliedAt FROM Application a WHERE a.appliedAt IS NOT NULL AND a.appliedAt >= :from AND a.appliedAt < :to",
                rangeFrom, toEffective);

        return AdminDashboardResponse.builder()
                .range(RangeDto.builder()
                        .from(rangeFrom)
                        .to(DashboardDateUtils.addBuckets(toExclusive, Granularity.Day, -1))
                        .granularity(granularity.name())
                        .build())
                .summary(SummaryDto.builder()
                        .totalUsers(current.users())
                        .candidateCount(current.candidates())
                        .hrCount(current.hrs())
                        .usersDelta(delta(current.users(), previous.users(), true))
                        .totalCompanies(current.companies())
                        .pendingCompanies(pendingCompanies)
                        .companiesDelta(delta(current.companies(), previous.companies(), true))
                        .totalJobs(current.jobs())
                        .activeJobs(activeJobs)
                        .jobsDelta(delta(current.jobs(), previous.jobs(), true))
                        .totalApplications((int) appAgg[0])
                        .applicationsDelta(delta(appAgg[0], appAgg[1], true))
                        .unseenFeedback(unseenFeedback)
                        .build())
                .activityTrend(buildTrend(rangeFrom, toExclusive, granularity, userTs, jobTs, appTs))
                .statusBreakdown(buildStatusBreakdown(statusCounts))
                .topCompanies(getTopCompanies(now))
                .pendingCompanies(getPendingCompanies())
                .recentFeedback(getRecentFeedback())
                .build();
    }

    private record EntityCounts(int users, int candidates, int hrs, int companies, int jobs) {}

    private EntityCounts getEntityCountsAt(Instant instant) {
        Object[] userRow = entityManager.createQuery(
                        """
                        SELECT COUNT(u.id),
                               COALESCE(SUM(CASE WHEN u.role = :cand THEN 1 ELSE 0 END), 0),
                               COALESCE(SUM(CASE WHEN u.role = :hr THEN 1 ELSE 0 END), 0)
                        FROM User u
                        WHERE u.isDelete = false AND (u.createdAt IS NULL OR u.createdAt <= :instant)
                        """,
                        Object[].class)
                .setParameter("cand", UserRole.CANDIDATE)
                .setParameter("hr", UserRole.HR)
                .setParameter("instant", instant)
                .getSingleResult();

        Long companies = entityManager.createQuery(
                        "SELECT COUNT(c.id) FROM Company c WHERE c.createdAt IS NULL OR c.createdAt <= :instant",
                        Long.class)
                .setParameter("instant", instant)
                .getSingleResult();

        Long jobs = entityManager.createQuery(
                        "SELECT COUNT(j.id) FROM Job j WHERE j.createdAt IS NULL OR j.createdAt <= :instant",
                        Long.class)
                .setParameter("instant", instant)
                .getSingleResult();

        return new EntityCounts(
                ((Number) userRow[0]).intValue(),
                ((Number) userRow[1]).intValue(),
                ((Number) userRow[2]).intValue(),
                companies.intValue(),
                jobs.intValue());
    }

    private int countActiveJobsAt(Instant instant) {
        return entityManager.createQuery(
                        """
                        SELECT COUNT(j.id) FROM Job j
                        WHERE (j.createdAt IS NULL OR j.createdAt <= :instant)
                          AND (j.expiredAt IS NULL OR j.expiredAt > :instant)
                        """,
                        Long.class)
                .setParameter("instant", instant)
                .getSingleResult()
                .intValue();
    }

    private int countPendingCompanies() {
        return entityManager.createQuery("SELECT COUNT(c.id) FROM Company c WHERE c.status = false", Long.class)
                .getSingleResult()
                .intValue();
    }

    private int countUnseenFeedback() {
        return entityManager.createQuery("SELECT COUNT(f.id) FROM Feedback f WHERE f.status = 'Unseen'", Long.class)
                .getSingleResult()
                .intValue();
    }

    private long[] getApplicationAggregates(Instant from, Instant to, Instant prevFrom, Instant prevTo) {
        Object[] row = entityManager.createQuery(
                        """
                        SELECT COALESCE(SUM(CASE WHEN a.appliedAt >= :from AND a.appliedAt < :to THEN 1 ELSE 0 END), 0),
                               COALESCE(SUM(CASE WHEN a.appliedAt >= :prevFrom AND a.appliedAt < :prevTo THEN 1 ELSE 0 END), 0)
                        FROM Application a
                        """,
                        Object[].class)
                .setParameter("from", from)
                .setParameter("to", to)
                .setParameter("prevFrom", prevFrom)
                .setParameter("prevTo", prevTo)
                .getSingleResult();
        return new long[] {((Number) row[0]).longValue(), ((Number) row[1]).longValue()};
    }

    private Map<String, Integer> getStatusCounts(Instant from, Instant to) {
        List<Object[]> rows = entityManager.createQuery(
                        """
                        SELECT a.status, COUNT(a.id)
                        FROM Application a
                        WHERE a.appliedAt >= :from AND a.appliedAt < :to
                        GROUP BY a.status
                        """,
                        Object[].class)
                .setParameter("from", from)
                .setParameter("to", to)
                .getResultList();
        Map<String, Integer> map = new HashMap<>();
        for (Object[] row : rows) {
            map.put((String) row[0], ((Number) row[1]).intValue());
        }
        return map;
    }

    private List<Instant> getTimestamps(String jpql, Instant from, Instant to) {
        return entityManager.createQuery(jpql, Instant.class)
                .setParameter("from", from)
                .setParameter("to", to)
                .getResultList();
    }

    private List<TopCompanyDto> getTopCompanies(Instant now) {
        List<Object[]> rows = entityManager.createQuery(
                        """
                        SELECT c.id, c.name, c.slug, c.status,
                               (SELECT COUNT(j.id) FROM Job j
                                WHERE j.company.id = c.id AND (j.expiredAt IS NULL OR j.expiredAt > :now)),
                               (SELECT COUNT(a.id) FROM Application a
                                WHERE a.job.company.id = c.id)
                        FROM Company c
                        ORDER BY 5 DESC, 6 DESC
                        """,
                        Object[].class)
                .setParameter("now", now)
                .setMaxResults(TOP_COMPANIES_LIMIT)
                .getResultList();

        return rows.stream()
                .map(r -> TopCompanyDto.builder()
                        .id((UUID) r[0])
                        .name((String) r[1])
                        .slug((String) r[2])
                        .isApproved((Boolean) r[3])
                        .openingVacancies(((Number) r[4]).intValue())
                        .totalApplications(((Number) r[5]).intValue())
                        .build())
                .toList();
    }

    private List<PendingCompanyDto> getPendingCompanies() {
        List<User> users = entityManager.createQuery(
                        """
                        SELECT u FROM User u
                        JOIN FETCH u.company c
                        WHERE u.role = :role AND c.status = false
                        ORDER BY c.createdAt DESC
                        """,
                        User.class)
                .setParameter("role", UserRole.HR)
                .setMaxResults(PENDING_COMPANIES_LIMIT)
                .getResultList();

        return users.stream()
                .map(u -> PendingCompanyDto.builder()
                        .id(u.getCompany().getId())
                        .name(u.getCompany().getName())
                        .hrName(u.getName())
                        .hrEmail(u.getEmail())
                        .submittedAt(u.getCompany().getCreatedAt())
                        .build())
                .toList();
    }

    private List<RecentFeedbackDto> getRecentFeedback() {
        List<Feedback> list = entityManager.createQuery(
                        "SELECT f FROM Feedback f ORDER BY f.createdAt DESC",
                        Feedback.class)
                .setMaxResults(RECENT_FEEDBACK_LIMIT)
                .getResultList();

        return list.stream()
                .map(f -> RecentFeedbackDto.builder()
                        .id(f.getId())
                        .topic(f.getTopic())
                        .description(f.getDescription())
                        .email(f.getEmail())
                        .createdAt(f.getCreatedAt())
                        .seen("Seen".equals(f.getStatus()))
                        .build())
                .toList();
    }

    private static StatDeltaDto delta(long current, long previous, boolean upIsGood) {
        return StatDeltaDto.builder()
                .value(DashboardDateUtils.percentDelta(current, previous))
                .upIsGood(upIsGood)
                .build();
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
            Instant from,
            Instant toExclusive,
            Granularity granularity,
            List<Instant> userTs,
            List<Instant> jobTs,
            List<Instant> appTs) {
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

        for (Instant ts : userTs) {
            int idx = DashboardDateUtils.bucketIndex(ts, first, granularity);
            if (idx >= 0 && idx < points.size()) {
                points.get(idx).setNewUsers(points.get(idx).getNewUsers() + 1);
            }
        }
        for (Instant ts : jobTs) {
            int idx = DashboardDateUtils.bucketIndex(ts, first, granularity);
            if (idx >= 0 && idx < points.size()) {
                points.get(idx).setNewJobs(points.get(idx).getNewJobs() + 1);
            }
        }
        for (Instant ts : appTs) {
            int idx = DashboardDateUtils.bucketIndex(ts, first, granularity);
            if (idx >= 0 && idx < points.size()) {
                points.get(idx).setApplications(points.get(idx).getApplications() + 1);
            }
        }
        return points;
    }
}
