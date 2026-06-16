package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.util.UUID;

public record EpiRequestRejected(
        UUID requestId,
        UUID handledBy,
        Instant occurredOn
) {
    public static EpiRequestRejected now(UUID requestId, UUID handledBy) {
        return new EpiRequestRejected(requestId, handledBy, Instant.now());
    }
}
