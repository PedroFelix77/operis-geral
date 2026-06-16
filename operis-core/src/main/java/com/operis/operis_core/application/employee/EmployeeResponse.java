package com.operis.operis_core.application.employee;

import com.operis.operis_core.domain.employee.Employee;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EmployeeResponse(
        UUID id,
        UUID sectorId,
        UUID positionId,
        UUID userId,
        String name,
        String cpf,
        String registrationNumber,
        LocalDate admissionDate,
        boolean active,
        Instant createdAt
) {
    public static EmployeeResponse from(Employee e) {
        return new EmployeeResponse(
                e.getId(),
                e.getSectorId(),
                e.getPositionId(),
                e.getUserId(),
                e.getName(),
                e.getCpf().formatted(),
                e.getRegistrationNumber(),
                e.getAdmissionDate(),
                e.isActive(),
                e.getCreatedAt()
        );
    }
}
