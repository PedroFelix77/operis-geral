package com.operis.operis_core.domain.incident;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: a workplace safety incident. Referenced to a Sector by id.
 * Per RN-07 it is never physically deleted, only deactivated (active=false).
 */
public class Incident {

    private UUID id;
    private UUID sectorId;
    private UUID registeredBy;
    private String title;
    private String description;
    private IncidentClassification classification;
    private String rootCause;
    private String correctiveMeasures;
    private LocalDate occurrenceDate;
    private LocalTime occurrenceTime;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public Incident(UUID id, UUID sectorId, UUID registeredBy, String title, String description,
                    IncidentClassification classification, String rootCause, String correctiveMeasures,
                    LocalDate occurrenceDate, LocalTime occurrenceTime, boolean active,
                    Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.sectorId = sectorId;
        this.registeredBy = registeredBy;
        this.title = title;
        this.description = description;
        this.classification = classification;
        this.rootCause = rootCause;
        this.correctiveMeasures = correctiveMeasures;
        this.occurrenceDate = occurrenceDate;
        this.occurrenceTime = occurrenceTime;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New incident report. */
    public Incident(UUID sectorId, UUID registeredBy, String title, String description,
                    IncidentClassification classification, String rootCause, String correctiveMeasures,
                    LocalDate occurrenceDate, LocalTime occurrenceTime) {
        this.id = UUID.randomUUID();
        this.sectorId = Objects.requireNonNull(sectorId, "sectorId is required");
        this.registeredBy = Objects.requireNonNull(registeredBy, "registeredBy is required");
        this.classification = Objects.requireNonNull(classification, "classification is required");
        this.occurrenceDate = Objects.requireNonNull(occurrenceDate, "occurrenceDate is required");
        setTitle(title);
        setDescription(description);
        this.rootCause = rootCause;
        this.correctiveMeasures = correctiveMeasures;
        this.occurrenceTime = occurrenceTime;
        this.active = true;
    }

    public void update(String title, String description, IncidentClassification classification,
                       String rootCause, String correctiveMeasures,
                       LocalDate occurrenceDate, LocalTime occurrenceTime) {
        setTitle(title);
        setDescription(description);
        this.classification = Objects.requireNonNull(classification, "classification is required");
        this.rootCause = rootCause;
        this.correctiveMeasures = correctiveMeasures;
        this.occurrenceDate = Objects.requireNonNull(occurrenceDate, "occurrenceDate is required");
        this.occurrenceTime = occurrenceTime;
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    private void setTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Incident title is required");
        }
        this.title = title.trim();
    }

    private void setDescription(String description) {
        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException("Incident description is required");
        }
        this.description = description.trim();
    }

    public UUID getId() {
        return id;
    }

    public UUID getSectorId() {
        return sectorId;
    }

    public UUID getRegisteredBy() {
        return registeredBy;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public IncidentClassification getClassification() {
        return classification;
    }

    public String getRootCause() {
        return rootCause;
    }

    public String getCorrectiveMeasures() {
        return correctiveMeasures;
    }

    public LocalDate getOccurrenceDate() {
        return occurrenceDate;
    }

    public LocalTime getOccurrenceTime() {
        return occurrenceTime;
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
