package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.HrDashboardResponse;
import java.util.UUID;

public interface HrDashboardService {
    HrDashboardResponse getDashboard(UUID userId, String from, String to, UUID jobId);
}
