package com.operis.operis_core.domain.epi;

import java.time.Instant;
import java.util.UUID;

/**
 * Aggregate Root: catalog of Personal Protective Equipment (PPE) available in
 * the system. Standalone aggregate; assignments and requests reference it by id.
 */
public class Epi {

    private UUID id;
    private String name;
    private String description;
    private String caNumber;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public Epi(UUID id, String name, String description, String caNumber,
               boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.caNumber = caNumber;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** Creation of a new catalog item. */
    public Epi(String name, String description, String caNumber) {
        this.id = UUID.randomUUID();
        setName(name);
        this.description = description;
        this.caNumber = normalize(caNumber);
        this.active = true;
    }

    public void update(String name, String description, String caNumber) {
        setName(name);
        this.description = description;
        this.caNumber = normalize(caNumber);
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    private void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Epi name is required");
        }
        this.name = name.trim();
    }

    private static String normalize(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getCaNumber() {
        return caNumber;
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
