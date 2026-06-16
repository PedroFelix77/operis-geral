package com.operis.operis_dashboard.infrastructure.client.dto;

import java.util.UUID;

public record CoreSectorDto(
        UUID id,
        String name,
        boolean active
) {
}
