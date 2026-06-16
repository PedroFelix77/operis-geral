package com.operis.operis_core.domain.events;

import com.operis.operis_core.domain.employeeepi.EpiReturnReason;

import java.time.Instant;
import java.util.UUID;

public record EpiReturned(
        UUID employeeEpiId,
        UUID employeeId,
        UUID epiId,
        EpiReturnReason reason,
        Instant occurredOn
) {
    public static EpiReturned now(UUID employeeEpiId, UUID employeeId, UUID epiId, EpiReturnReason reason) {
        return new EpiReturned(employeeEpiId, employeeId, epiId, reason, Instant.now());
    }
}
