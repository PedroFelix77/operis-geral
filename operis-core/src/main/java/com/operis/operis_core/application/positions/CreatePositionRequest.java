package com.operis.operis_core.application.positions;

import com.operis.operis_core.domain.positions.RiskLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreatePositionRequest(
        @NotBlank(message = "positionName is required")
        String positionName,

        String description,

        @NotNull(message = "riskLevel is required")
        RiskLevel riskLevel
) {}
