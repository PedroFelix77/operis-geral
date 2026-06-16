package com.operis.operis_core.application.employeeepi;

import com.operis.operis_core.domain.employeeepi.EpiReturnReason;
import jakarta.validation.constraints.NotNull;

public record ReturnEpiRequest(
        @NotNull(message = "returnReason is required")
        EpiReturnReason returnReason
) {}
