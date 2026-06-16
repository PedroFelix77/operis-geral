package com.operis.operis_core.application.epirequest;

import com.operis.operis_core.domain.epirequest.EpiRequest;
import com.operis.operis_core.domain.epirequest.EpiRequestStatus;

import java.time.Instant;
import java.util.UUID;

public record EpiRequestResponse(
        UUID id,
        UUID employeeId,
        UUID epiId,
        String reason,
        EpiRequestStatus status,
        String responseNote,
        UUID handledBy,
        Instant handledAt,
        Instant createdAt
) {
    public static EpiRequestResponse from(EpiRequest r) {
        return new EpiRequestResponse(
                r.getId(),
                r.getEmployeeId(),
                r.getEpiId(),
                r.getReason(),
                r.getStatus(),
                r.getResponseNote(),
                r.getHandledBy(),
                r.getHandledAt(),
                r.getCreatedAt()
        );
    }
}
