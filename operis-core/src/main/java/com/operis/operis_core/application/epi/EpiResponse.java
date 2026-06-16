package com.operis.operis_core.application.epi;

import com.operis.operis_core.domain.epi.Epi;

import java.time.Instant;
import java.util.UUID;

public record EpiResponse(
        UUID id,
        String name,
        String description,
        String caNumber,
        boolean active,
        Instant createdAt
) {
    public static EpiResponse from(Epi epi) {
        return new EpiResponse(
                epi.getId(), epi.getName(), epi.getDescription(),
                epi.getCaNumber(), epi.isActive(), epi.getCreatedAt()
        );
    }
}
