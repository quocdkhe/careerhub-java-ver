package id.vn.quocdk.careerhub.util;

import java.util.List;

public final class ApplicationStatusDisplay {

    private ApplicationStatusDisplay() {}

    public record StatusSliceSpec(String status, String key, String label) {}

    public static final List<StatusSliceSpec> DASHBOARD_ORDER = List.of(
            new StatusSliceSpec(null, "Pending", "Chờ duyệt"),
            new StatusSliceSpec("Matched", "Matched", "Phù hợp"),
            new StatusSliceSpec("NotMatched", "NotMatched", "Chưa phù hợp"),
            new StatusSliceSpec("Interview", "Interview", "Phỏng vấn"),
            new StatusSliceSpec("Offer", "Offer", "Offer"),
            new StatusSliceSpec("Hired", "Hired", "Đã tuyển"),
            new StatusSliceSpec("Failed", "Failed", "Từ chối"));

    public static String forCandidate(String status) {
        if (status == null) {
            return null;
        }
        if ("Matched".equals(status) || "NotMatched".equals(status)) {
            return "ReceivedCV";
        }
        return status;
    }
}
