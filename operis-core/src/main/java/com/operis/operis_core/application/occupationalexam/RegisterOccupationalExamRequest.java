package com.operis.operis_core.application.occupationalexam;

import com.operis.operis_core.domain.occupationalexam.OccupationalExamResult;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamType;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

public record RegisterOccupationalExamRequest(
        @NotNull(message = "employeeId is required")
        UUID employeeId,

        @NotNull(message = "type is required")
        OccupationalExamType type,

        @NotNull(message = "completionDate is required")
        LocalDate completionDate,

        @NotNull(message = "expirationDate is required")
        LocalDate expirationDate,

        @NotNull(message = "result is required")
        OccupationalExamResult result,

        String doctorName,

        String doctorCrm,

        String observations
) {}
