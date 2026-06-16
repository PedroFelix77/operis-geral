package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EpiAssignedToEmployee(
        UUID employeeEpiId,
        UUID employeeId,
        UUID epiId,
        LocalDate expirationDate,
        Instant occurredOn
) {
    public static EpiAssignedToEmployee now(UUID employeeEpiId, UUID employeeId, UUID epiId, LocalDate expirationDate) {
        return new EpiAssignedToEmployee(employeeEpiId, employeeId, epiId, expirationDate, Instant.now());
    }
}
