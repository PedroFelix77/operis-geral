package com.operis.operis_core.application.incident;

import com.operis.operis_core.domain.incident.Incident;
import com.operis.operis_core.domain.incident.IncidentClassification;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record IncidentResponse(
        UUID id,
        UUID sectorId,
        String title,
        String description,
        IncidentClassification classification,
        String rootCause,
        String correctiveMeasures,
        LocalDate occurrenceDate,
        LocalTime occurrenceTime,
        boolean active,
        Instant createdAt
) {
    public static IncidentResponse from(Incident i) {
        return new IncidentResponse(
                i.getId(),
                i.getSectorId(),
                i.getTitle(),
                i.getDescription(),
                i.getClassification(),
                i.getRootCause(),
                i.getCorrectiveMeasures(),
                i.getOccurrenceDate(),
                i.getOccurrenceTime(),
                i.isActive(),
                i.getCreatedAt()
        );
    }
}
