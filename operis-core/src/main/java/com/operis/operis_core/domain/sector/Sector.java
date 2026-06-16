package com.operis.operis_core.domain.sector;

import java.time.Instant;
import java.util.UUID;

public class Sector {

    private UUID id;
    private String sectorName;
    private String description;
    private boolean active = true;
    private UUID createdBy;
    private Instant createdAt;
    private Instant updatedAt;

    public Sector(UUID id, String sectorName, String description, boolean active, UUID createdBy, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.sectorName = sectorName;
        this.description = description;
        this.active = active;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Sector(String sectorName, String description, UUID createdBy) {
        this.sectorName = sectorName;
        this.description = description;
        this.createdBy = createdBy;
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    public void update(String sectorName, String description){
        this.sectorName = sectorName;
        this.description = description;
    }

    public UUID getId() {
        return id;
    }

    public String getSectorName() {
        return sectorName;
    }

    public String getDescription() {
        return description;
    }

    public boolean isActive() {
        return active;
    }

    public UUID getCreatedBy() {
        return createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
