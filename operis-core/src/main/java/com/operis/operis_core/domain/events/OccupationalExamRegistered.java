package com.operis.operis_core.domain.events;

import com.operis.operis_core.domain.occupationalexam.OccupationalExamResult;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamType;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record OccupationalExamRegistered(
        UUID occupationalExamId,
        UUID employeeId,
        OccupationalExamType type,
        OccupationalExamResult result,
        LocalDate expirationDate,
        Instant occurredOn
) {
    public static OccupationalExamRegistered now(UUID occupationalExamId, UUID employeeId,
                                                 OccupationalExamType type, OccupationalExamResult result,
                                                 LocalDate expirationDate) {
        return new OccupationalExamRegistered(occupationalExamId, employeeId, type, result, expirationDate, Instant.now());
    }
}
