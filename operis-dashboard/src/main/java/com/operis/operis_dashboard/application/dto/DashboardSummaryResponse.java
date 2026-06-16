package com.operis.operis_dashboard.application.dto;

public record DashboardSummaryResponse(
        long totalEmployees,
        double overallCompliance,
        long incidentsThisMonth,
        long expiringEpis
) {
}
