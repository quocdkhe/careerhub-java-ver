package id.vn.quocdk.careerhub.util;

public final class ApplicationStatusDisplay {

    private ApplicationStatusDisplay() {}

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
