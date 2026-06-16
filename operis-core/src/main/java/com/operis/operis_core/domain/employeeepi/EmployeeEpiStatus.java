package com.operis.operis_core.domain.employeeepi;

import java.time.LocalDate;

public enum EmployeeEpiStatus {
    VALID,
    EXPIRED,
    PENDING_RENEWAL,
    RETURNED;

    /**
     * Derives the status from the expiration date. PENDING_RENEWAL is reserved
     * for a future renewal-window rule and is not assigned automatically yet.
     */
    public static EmployeeEpiStatus fromValidity(LocalDate expirationDate, LocalDate reference) {
        return expirationDate.isBefore(reference) ? EXPIRED : VALID;
    }
}
