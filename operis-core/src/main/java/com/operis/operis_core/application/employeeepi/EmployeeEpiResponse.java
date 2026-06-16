package com.operis.operis_core.application.employeeepi;

import com.operis.operis_core.domain.employeeepi.EmployeeEpi;
import com.operis.operis_core.domain.employeeepi.EmployeeEpiStatus;
import com.operis.operis_core.domain.employeeepi.EpiReturnReason;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EmployeeEpiResponse(
        UUID id,
        UUID employeeId,
        UUID epiId,
        LocalDate deliveryDate,
        LocalDate expirationDate,
        EmployeeEpiStatus status,
        String notes,
        Instant returnedAt,
        EpiReturnReason returnReason,
        boolean active,
        Instant createdAt
) {
    public static EmployeeEpiResponse from(EmployeeEpi e) {
        return new EmployeeEpiResponse(
                e.getId(),
                e.getEmployeeId(),
                e.getEpiId(),
                e.getDeliveryDate(),
                e.getExpirationDate(),
                e.getStatus(),
                e.getNotes(),
                e.getReturnedAt(),
                e.getReturnReason(),
                e.isActive(),
                e.getCreatedAt()
        );
    }
}
