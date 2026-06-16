package com.operis.operis_core.application.employee;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record CreateEmployeeRequest(
        @NotNull(message = "sectorId is required")
        UUID sectorId,

        @NotNull(message = "positionId is required")
        UUID positionId,

        UUID userId,

        @NotBlank(message = "name is required")
        String name,

        @NotBlank(message = "cpf is required")
        String cpf,

        String registrationNumber,

        @NotNull(message = "admissionDate is required")
        LocalDate admissionDate
) {}
