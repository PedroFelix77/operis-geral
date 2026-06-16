package com.operis.operis_core.domain.events;

import com.operis.operis_core.domain.incident.IncidentClassification;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record IncidentReported(
        UUID incidentId,
        UUID sectorId,
        IncidentClassification classification,
        LocalDate occurrenceDate,
        Instant occurredOn
) {
    public static IncidentReported now(UUID incidentId, UUID sectorId,
                                       IncidentClassification classification, LocalDate occurrenceDate) {
        return new IncidentReported(incidentId, sectorId, classification, occurrenceDate, Instant.now());
    }
}
