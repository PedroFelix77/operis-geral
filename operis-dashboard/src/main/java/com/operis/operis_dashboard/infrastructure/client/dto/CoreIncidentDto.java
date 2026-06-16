package com.operis.operis_dashboard.infrastructure.client.dto;

import java.time.LocalDate;
import java.util.UUID;

public record CoreIncidentDto(
        UUID id,
        UUID sectorId,
        String title,
        String classification,
        LocalDate occurrenceDate,
        boolean active
) {
}
