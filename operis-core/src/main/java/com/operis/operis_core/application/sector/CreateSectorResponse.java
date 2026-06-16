package com.operis.operis_core.application.sector;

import java.time.Instant;
import java.util.UUID;

public record CreateSectorResponse(
        UUID id, String name, String description,
        boolean active, Instant createdAt
) {}
