package com.operis.operis_core.application.employeeepi;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record AssignEpiRequest(
        @NotNull(message = "employeeId is required")
        UUID employeeId,

        @NotNull(message = "epiId is required")
        UUID epiId,

        @NotNull(message = "deliveryDate is required")
        LocalDate deliveryDate,

        @NotNull(message = "expirationDate is required")
        LocalDate expirationDate,

        String notes
) {}
