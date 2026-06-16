package com.operis.operis_core.application.incidentemployee;

import com.operis.operis_core.domain.incidentemployee.IncidentRole;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.time.LocalDate;

public record UpdateIncidentEmployeeRequest(
        @NotNull(message = "role is required")
        IncidentRole role,

        boolean hadInjury,

        String injuryDescription,

        String affectedBodyPart,

        boolean hadLeave,

        @PositiveOrZero(message = "leaveDays cannot be negative")
        Integer leaveDays,

        LocalDate expectedReturnDate,

        String observations
) {}
