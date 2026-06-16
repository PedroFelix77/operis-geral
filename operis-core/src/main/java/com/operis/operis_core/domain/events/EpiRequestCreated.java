package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.util.UUID;

public record EpiRequestCreated(
        UUID requestId,
        UUID employeeId,
        UUID epiId,
        Instant occurredOn
) {
    public static EpiRequestCreated now(UUID requestId, UUID employeeId, UUID epiId) {
        return new EpiRequestCreated(requestId, employeeId, epiId, Instant.now());
    }
}
