package com.operis.operis_core.domain.positions;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: catalog of job positions/functions in the organization.
 * Standalone aggregate; employees reference it by id.
 */
public class Position {

    private UUID id;
    private String positionName;
    private String description;
    private RiskLevel riskLevel;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public Position(UUID id, String positionName, String description, RiskLevel riskLevel,
                    boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.positionName = positionName;
        this.description = description;
        this.riskLevel = riskLevel;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** Creation of a new catalog item. */
    public Position(String positionName, String description, RiskLevel riskLevel) {
        this.id = UUID.randomUUID();
        setPositionName(positionName);
        this.description = description;
        this.riskLevel = Objects.requireNonNull(riskLevel, "riskLevel is required");
        this.active = true;
    }

    public void update(String positionName, String description, RiskLevel riskLevel) {
        setPositionName(positionName);
        this.description = description;
        this.riskLevel = Objects.requireNonNull(riskLevel, "riskLevel is required");
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    private void setPositionName(String positionName) {
        if (positionName == null || positionName.isBlank()) {
            throw new IllegalArgumentException("Position name is required");
        }
        this.positionName = positionName.trim();
    }

    public UUID getId() {
        return id;
    }

    public String getPositionName() {
        return positionName;
    }

    public String getDescription() {
        return description;
    }

    public RiskLevel getRiskLevel() {
        return riskLevel;
    }

    public boolean isActive() {
        return active;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
