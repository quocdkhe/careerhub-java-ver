package id.vn.quocdk.careerhub.service;

import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse;

public interface AdminDashboardService {
    AdminDashboardResponse getDashboard(String from, String to);
}
