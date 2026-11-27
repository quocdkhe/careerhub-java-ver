package id.vn.quocdk.careerhub.controller;

import id.vn.quocdk.careerhub.dto.response.AdminDashboardResponse;
import id.vn.quocdk.careerhub.dto.response.ApiResponse;
import id.vn.quocdk.careerhub.service.AdminDashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@SecurityRequirement(name = "cookieAuth")
@Tag(name = "Admin Dashboard", description = "Admin-only: platform analytics dashboard")
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    public AdminDashboardController(AdminDashboardService adminDashboardService) {
        this.adminDashboardService = adminDashboardService;
    }

    @GetMapping
    @Operation(summary = "Get admin platform dashboard metrics")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard(
            @RequestParam(name = "from", required = false) String from,
            @RequestParam(name = "to", required = false) String to) {
        return ResponseEntity.ok(ApiResponse.success(adminDashboardService.getDashboard(from, to)));
    }
}
