package com.operis.operis_dashboard.infrastructure.client.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CoreOccupationalExamDto(
        UUID id,
        UUID employeeId,
        LocalDate expirationDate,
        String result,
        boolean active
) {
}
