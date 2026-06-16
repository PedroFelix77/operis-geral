package com.operis.operis_dashboard.application.dto;

import java.time.LocalDate;
import java.util.UUID;

public record RecentIncidentResponse(
        UUID id,
        String title,
        UUID sectorId,
        String sectorName,
        LocalDate occurrenceDate,
        String status
) {
}
