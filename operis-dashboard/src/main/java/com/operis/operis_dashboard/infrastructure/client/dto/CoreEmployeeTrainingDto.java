package com.operis.operis_dashboard.infrastructure.client.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CoreEmployeeTrainingDto(
        UUID id,
        UUID employeeId,
        LocalDate expirationDate,
        String status,
        boolean active
) {
}
