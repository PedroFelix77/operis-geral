package com.operis.operis_core.application.occupationalexam;

import com.operis.operis_core.domain.occupationalexam.OccupationalExam;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamResult;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamType;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record OccupationalExamResponse(
        UUID id,
        UUID employeeId,
        OccupationalExamType type,
        LocalDate completionDate,
        LocalDate expirationDate,
        OccupationalExamResult result,
        String doctorName,
        String doctorCrm,
        String observations,
        boolean active,
        Instant createdAt
) {
    public static OccupationalExamResponse from(OccupationalExam e) {
        return new OccupationalExamResponse(
                e.getId(),
                e.getEmployeeId(),
                e.getType(),
                e.getCompletionDate(),
                e.getExpirationDate(),
                e.getResult(),
                e.getDoctorName(),
                e.getDoctorCrm(),
                e.getObservations(),
                e.isActive(),
                e.getCreatedAt()
        );
    }
}
