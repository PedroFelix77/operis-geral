package com.operis.operis_core.application.incidentemployee;

import com.operis.operis_core.domain.incidentemployee.IncidentEmployee;
import com.operis.operis_core.domain.incidentemployee.IncidentRole;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record IncidentEmployeeResponse(
        UUID id,
        UUID incidentId,
        UUID employeeId,
        IncidentRole role,
        boolean hadInjury,
        String injuryDescription,
        String affectedBodyPart,
        boolean hadLeave,
        Integer leaveDays,
        LocalDate expectedReturnDate,
        String observations,
        Instant createdAt
) {
    public static IncidentEmployeeResponse from(IncidentEmployee e) {
        return new IncidentEmployeeResponse(
                e.getId(),
                e.getIncidentId(),
                e.getEmployeeId(),
                e.getRole(),
                e.isHadInjury(),
                e.getInjuryDescription(),
                e.getAffectedBodyPart(),
                e.isHadLeave(),
                e.getLeaveDays(),
                e.getExpectedReturnDate(),
                e.getObservations(),
                e.getCreatedAt()
        );
    }
}
