package com.operis.operis_core.application.epirequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

/**
 * Public (no-auth) payload. The employee is resolved by CPF on the server side.
 */
public record CreateEpiRequestRequest(
        @NotBlank(message = "cpf is required")
        String cpf,

        @NotNull(message = "epiId is required")
        UUID epiId,

        @NotBlank(message = "reason is required")
        String reason
) {}
