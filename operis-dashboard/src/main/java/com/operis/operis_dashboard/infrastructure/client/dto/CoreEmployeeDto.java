package com.operis.operis_dashboard.infrastructure.client.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CoreEmployeeDto(
        UUID id,
        UUID sectorId,
        UUID positionId,
        String name,
        boolean active,
        LocalDate admissionDate
) {
}
