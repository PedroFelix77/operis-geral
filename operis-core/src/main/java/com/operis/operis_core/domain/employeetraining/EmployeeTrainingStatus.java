package com.operis.operis_core.domain.employeetraining;

import java.time.LocalDate;

public enum EmployeeTrainingStatus {
    VALID,
    EXPIRED,
    PENDING;

    /**
     * Derives the status from the expiration date. PENDING is reserved for a
     * future "scheduled but not completed" rule and is not assigned automatically.
     */
    public static EmployeeTrainingStatus fromValidity(LocalDate expirationDate, LocalDate reference) {
        return expirationDate.isBefore(reference) ? EXPIRED : VALID;
    }
}
