package com.operis.operis_core.application.sector;

import jakarta.validation.constraints.NotBlank;

public record CreateSectorRequest(
        @NotBlank(message = "nome obrigatorio")
        String sectorName,
        String description
) {}
