package com.operis.operis_core.application.employeetraining;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record RegisterEmployeeTrainingRequest(
        @NotNull(message = "employeeId is required")
        UUID employeeId,

        @NotNull(message = "trainingId is required")
        UUID trainingId,

        @NotNull(message = "completionDate is required")
        LocalDate completionDate,

        @NotNull(message = "expirationDate is required")
        LocalDate expirationDate,

        String institution
) {}
