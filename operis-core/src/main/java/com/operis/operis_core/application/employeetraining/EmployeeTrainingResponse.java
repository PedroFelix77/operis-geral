package com.operis.operis_core.application.employeetraining;

import com.operis.operis_core.domain.employeetraining.EmployeeTraining;
import com.operis.operis_core.domain.employeetraining.EmployeeTrainingStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EmployeeTrainingResponse(
        UUID id,
        UUID employeeId,
        UUID trainingId,
        LocalDate completionDate,
        LocalDate expirationDate,
        String institution,
        EmployeeTrainingStatus status,
        boolean active,
        Instant createdAt
) {
    public static EmployeeTrainingResponse from(EmployeeTraining e) {
        return new EmployeeTrainingResponse(
                e.getId(),
                e.getEmployeeId(),
                e.getTrainingId(),
                e.getCompletionDate(),
                e.getExpirationDate(),
                e.getInstitution(),
                e.getStatus(),
                e.isActive(),
                e.getCreatedAt()
        );
    }
}
