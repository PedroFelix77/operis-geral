package com.operis.operis_core.application.employee;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record UpdateEmployeeRequest(
        @NotNull(message = "sectorId is required")
        UUID sectorId,

        @NotNull(message = "positionId is required")
        UUID positionId,

        @NotBlank(message = "name is required")
        String name,

        String registrationNumber
) {}
