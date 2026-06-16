package com.operis.operis_core.domain.events;

import java.time.Instant;
import java.util.UUID;

public record EpiRequestDelivered(
        UUID requestId,
        UUID handledBy,
        Instant occurredOn
) {
    public static EpiRequestDelivered now(UUID requestId, UUID handledBy) {
        return new EpiRequestDelivered(requestId, handledBy, Instant.now());
    }
}
