package com.operis.operis_core.application.epi;

import jakarta.validation.constraints.NotBlank;

public record CreateEpiRequest(
        @NotBlank(message = "name is required")
        String name,

        String description,

        String caNumber
) {}
