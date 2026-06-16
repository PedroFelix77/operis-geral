package com.operis.operis_dashboard.application.dto;

import java.util.UUID;

public record DashboardAlertResponse(
        UUID employeeId,
        String employeeName,
        String message,
        String severity
) {
}
