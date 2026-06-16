package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.util.UUID;

public record EpiRequestApproved(
        UUID requestId,
        UUID handledBy,
        Instant occurredOn
) {
    public static EpiRequestApproved now(UUID requestId, UUID handledBy) {
        return new EpiRequestApproved(requestId, handledBy, Instant.now());
    }
}
