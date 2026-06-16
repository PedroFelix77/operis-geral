package com.operis.operis_core.application.incident;

import com.operis.operis_core.domain.incident.IncidentClassification;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record CreateIncidentRequest(
        @NotNull(message = "sectorId is required")
        UUID sectorId,

        @NotBlank(message = "title is required")
        String title,

        @NotBlank(message = "description is required")
        String description,

        @NotNull(message = "classification is required")
        IncidentClassification classification,

        String rootCause,

        String correctiveMeasures,

        @NotNull(message = "occurrenceDate is required")
        LocalDate occurrenceDate,

        LocalTime occurrenceTime
) {}
