package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TrainingCompletedByEmployee(
        UUID employeeTrainingId,
        UUID employeeId,
        UUID trainingId,
        LocalDate expirationDate,
        Instant occurredOn
) {
    public static TrainingCompletedByEmployee now(UUID employeeTrainingId, UUID employeeId,
                                                  UUID trainingId, LocalDate expirationDate) {
        return new TrainingCompletedByEmployee(employeeTrainingId, employeeId, trainingId, expirationDate, Instant.now());
    }
}
