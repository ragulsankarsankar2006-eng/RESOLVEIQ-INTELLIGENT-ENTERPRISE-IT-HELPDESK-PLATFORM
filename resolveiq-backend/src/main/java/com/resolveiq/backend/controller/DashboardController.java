package com.resolveiq.backend.controller;

import com.resolveiq.backend.dto.AdminDashboardResponse;
import com.resolveiq.backend.dto.EmployeeDashboardResponse;
import com.resolveiq.backend.dto.EngineerDashboardResponse;
import com.resolveiq.backend.security.UserPrincipal;
import com.resolveiq.backend.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/admin")
    public AdminDashboardResponse getAdminDashboard() {
        return dashboardService.getAdminDashboard();
    }

    @GetMapping("/employee/{employeeId}")
    public EmployeeDashboardResponse getEmployeeDashboard(
            @PathVariable Long employeeId,
            @AuthenticationPrincipal UserPrincipal currentUser) {
        return dashboardService.getEmployeeDashboard(employeeId, currentUser);
    }

    @GetMapping("/engineer")
    public EngineerDashboardResponse getEngineerDashboard() {
        return dashboardService.getEngineerDashboard();
    }
}
