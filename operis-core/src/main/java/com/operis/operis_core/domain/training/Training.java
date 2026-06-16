package com.operis.operis_core.domain.training;

import java.time.Instant;
import java.util.UUID;

/**
 * Aggregate Root: catalog of mandatory/optional trainings available in the
 * system. Standalone aggregate; employee completions reference it by id.
 */
public class Training {

    private UUID id;
    private String name;
    private String description;
    private Integer workload;
    private int validityDays;
    private boolean mandatory;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public Training(UUID id, String name, String description, Integer workload, int validityDays,
                    boolean mandatory, boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.workload = workload;
        this.validityDays = validityDays;
        this.mandatory = mandatory;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** Creation of a new catalog item. */
    public Training(String name, String description, Integer workload, int validityDays, boolean mandatory) {
        this.id = UUID.randomUUID();
        setName(name);
        this.description = description;
        setWorkload(workload);
        setValidityDays(validityDays);
        this.mandatory = mandatory;
        this.active = true;
    }

    public void update(String name, String description, Integer workload, int validityDays, boolean mandatory) {
        setName(name);
        this.description = description;
        setWorkload(workload);
        setValidityDays(validityDays);
        this.mandatory = mandatory;
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    private void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Training name is required");
        }
        this.name = name.trim();
    }

    private void setValidityDays(int validityDays) {
        if (validityDays <= 0) {
            throw new IllegalArgumentException("validityDays must be greater than zero");
        }
        this.validityDays = validityDays;
    }

    private void setWorkload(Integer workload) {
        if (workload != null && workload < 0) {
            throw new IllegalArgumentException("workload cannot be negative");
        }
        this.workload = workload;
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

    public Integer getWorkload() {
        return workload;
    }

    public int getValidityDays() {
        return validityDays;
    }

    public boolean isMandatory() {
        return mandatory;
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
