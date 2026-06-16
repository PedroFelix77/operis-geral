package com.operis.operis_core.application.training;

import com.operis.operis_core.domain.training.Training;

import java.time.Instant;
import java.util.UUID;

public record TrainingResponse(
        UUID id,
        String name,
        String description,
        Integer workload,
        int validityDays,
        boolean mandatory,
        boolean active,
        Instant createdAt
) {
    public static TrainingResponse from(Training t) {
        return new TrainingResponse(
                t.getId(), t.getName(), t.getDescription(), t.getWorkload(),
                t.getValidityDays(), t.isMandatory(), t.isActive(), t.getCreatedAt()
        );
    }
}
