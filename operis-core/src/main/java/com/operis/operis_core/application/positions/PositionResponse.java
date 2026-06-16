package com.operis.operis_core.application.positions;

import com.operis.operis_core.domain.positions.Position;
import com.operis.operis_core.domain.positions.RiskLevel;

import java.time.Instant;
import java.util.UUID;

public record PositionResponse(
        UUID id,
        String positionName,
        String description,
        RiskLevel riskLevel,
        boolean active,
        Instant createdAt
) {
    public static PositionResponse from(Position p) {
        return new PositionResponse(
                p.getId(),
                p.getPositionName(),
                p.getDescription(),
                p.getRiskLevel(),
                p.isActive(),
                p.getCreatedAt()
        );
    }
}
