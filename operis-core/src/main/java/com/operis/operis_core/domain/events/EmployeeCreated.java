package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.util.UUID;

public record EmployeeCreated(
        UUID employeeId,
        UUID sectorId,
        UUID positionId,
        Instant occurredOn
) {
    public static EmployeeCreated now(UUID employeeId, UUID sectorId, UUID positionId) {
        return new EmployeeCreated(employeeId, sectorId, positionId, Instant.now());
    }
}
