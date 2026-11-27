package id.vn.quocdk.careerhub.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;

/**
 * Shared Vietnam-timezone (UTC+7) range parsing and bucketing helpers for Admin and HR dashboards.
 */
public final class DashboardDateUtils {

    public static final int DEFAULT_RANGE_DAYS = 30;
    public static final int MAX_RANGE_DAYS = 366;
    public static final int MAX_TREND_BUCKETS = 400;
    public static final ZoneOffset VN_OFFSET = ZoneOffset.ofHours(7);

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE;
    private static final DateTimeFormatter HOUR_LABEL = DateTimeFormatter.ofPattern("HH:00");
    private static final DateTimeFormatter DAY_LABEL = DateTimeFormatter.ofPattern("dd/MM");

    private DashboardDateUtils() {}

    public enum Granularity {
        Hour,
        Day,
        Month
    }

    public record DateRange(Instant from, Instant toExclusive) {}

    public static DateRange resolveRange(String from, String to, Instant now) {
        Instant todayStart = floorToBucket(now, Granularity.Day);

        if (from == null && to == null) {
            return new DateRange(
                    addBuckets(todayStart, Granularity.Day, -(DEFAULT_RANGE_DAYS - 1)),
                    addBuckets(todayStart, Granularity.Day, 1));
        }

        if (from == null || to == null) {
            throw new IllegalArgumentException("Phải truyền đồng thời from và to");
        }

        Instant fromUtc = parseVnDate(from, "from");
        Instant toUtc = parseVnDate(to, "to");

        if (toUtc.isBefore(fromUtc)) {
            throw new IllegalArgumentException("from phải nhỏ hơn hoặc bằng to");
        }

        Instant toExclusive = addBuckets(toUtc, Granularity.Day, 1);
        long days = ChronoUnit.DAYS.between(fromUtc, toExclusive);
        if (days > MAX_RANGE_DAYS) {
            throw new IllegalArgumentException("Khoảng thời gian tối đa là " + MAX_RANGE_DAYS + " ngày");
        }

        return new DateRange(fromUtc, toExclusive);
    }

    public static Instant parseVnDate(String raw, String field) {
        try {
            LocalDate date = LocalDate.parse(raw.trim(), DATE_FORMATTER);
            return date.atStartOfDay().atOffset(VN_OFFSET).toInstant();
        } catch (DateTimeParseException ex) {
            throw new IllegalArgumentException(field + " không hợp lệ, định dạng yêu cầu yyyy-MM-dd");
        }
    }

    public static Granularity selectGranularity(Instant from, Instant toExclusive) {
        long hours = ChronoUnit.HOURS.between(from, toExclusive);
        if (hours <= 48) {
            return Granularity.Hour;
        }
        return hours <= 62L * 24 ? Granularity.Day : Granularity.Month;
    }

    public static Instant floorToBucket(Instant instant, Granularity granularity) {
        OffsetDateTime local = instant.atOffset(VN_OFFSET);
        OffsetDateTime start = switch (granularity) {
            case Hour -> OffsetDateTime.of(
                    local.getYear(), local.getMonthValue(), local.getDayOfMonth(), local.getHour(), 0, 0, 0, VN_OFFSET);
            case Day -> OffsetDateTime.of(
                    local.getYear(), local.getMonthValue(), local.getDayOfMonth(), 0, 0, 0, 0, VN_OFFSET);
            case Month -> OffsetDateTime.of(
                    local.getYear(), local.getMonthValue(), 1, 0, 0, 0, 0, VN_OFFSET);
        };
        return start.toInstant();
    }

    public static Instant addBuckets(Instant anchorUtc, Granularity granularity, int n) {
        OffsetDateTime local = anchorUtc.atOffset(VN_OFFSET);
        OffsetDateTime next = switch (granularity) {
            case Hour -> local.plusHours(n);
            case Day -> local.plusDays(n);
            case Month -> local.plusMonths(n);
        };
        return next.toInstant();
    }

    public static int bucketIndex(Instant instant, Instant firstUtc, Granularity granularity) {
        if (granularity == Granularity.Month) {
            OffsetDateTime local = instant.atOffset(VN_OFFSET);
            OffsetDateTime first = firstUtc.atOffset(VN_OFFSET);
            return (local.getYear() * 12 + local.getMonthValue())
                    - (first.getYear() * 12 + first.getMonthValue());
        }
        Instant floored = floorToBucket(instant, granularity);
        return granularity == Granularity.Hour
                ? (int) ChronoUnit.HOURS.between(firstUtc, floored)
                : (int) ChronoUnit.DAYS.between(firstUtc, floored);
    }

    public static String formatBucketLabel(Instant bucketStartUtc, Granularity granularity) {
        OffsetDateTime local = bucketStartUtc.atOffset(VN_OFFSET);
        return switch (granularity) {
            case Hour -> HOUR_LABEL.format(local);
            case Day -> DAY_LABEL.format(local);
            case Month -> "T" + local.getMonthValue() + "/" + String.format("%02d", local.getYear() % 100);
        };
    }

    public static BigDecimal percentDelta(long current, long previous) {
        if (previous == 0L) {
            return current > 0L ? BigDecimal.valueOf(100) : BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(current - previous)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(previous), 1, RoundingMode.HALF_UP);
    }

    public static BigDecimal round1(BigDecimal value) {
        return value == null ? null : value.setScale(1, RoundingMode.HALF_UP);
    }

    public static BigDecimal pointDelta(BigDecimal current, BigDecimal previous) {
        if (current == null || previous == null) {
            return null;
        }
        return current.subtract(previous).setScale(1, RoundingMode.HALF_UP);
    }
}
