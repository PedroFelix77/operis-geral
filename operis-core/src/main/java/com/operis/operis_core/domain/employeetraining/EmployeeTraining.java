package com.operis.operis_core.domain.employeetraining;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: registers that an employee completed a training, with validity
 * control. Junction with attributes (never a plain @ManyToMany). References
 * Employee and Training by identity (UUID).
 */
public class EmployeeTraining {

    private UUID id;
    private UUID employeeId;
    private UUID trainingId;
    private UUID registeredBy;
    private LocalDate completionDate;
    private LocalDate expirationDate;
    private String institution;
    private EmployeeTrainingStatus status;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public EmployeeTraining(UUID id, UUID employeeId, UUID trainingId, UUID registeredBy,
                            LocalDate completionDate, LocalDate expirationDate, String institution,
                            EmployeeTrainingStatus status, boolean active,
                            Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.trainingId = trainingId;
        this.registeredBy = registeredBy;
        this.completionDate = completionDate;
        this.expirationDate = expirationDate;
        this.institution = institution;
        this.status = status;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New completion record. */
    public EmployeeTraining(UUID employeeId, UUID trainingId, UUID registeredBy,
                            LocalDate completionDate, LocalDate expirationDate, String institution) {
        this.id = UUID.randomUUID();
        this.employeeId = Objects.requireNonNull(employeeId, "employeeId is required");
        this.trainingId = Objects.requireNonNull(trainingId, "trainingId is required");
        this.registeredBy = Objects.requireNonNull(registeredBy, "registeredBy is required");
        this.completionDate = Objects.requireNonNull(completionDate, "completionDate is required");
        this.expirationDate = Objects.requireNonNull(expirationDate, "expirationDate is required");
        if (expirationDate.isBefore(completionDate)) {
            throw new IllegalArgumentException("expirationDate must be on or after completionDate");
        }
        this.institution = institution;
        this.status = EmployeeTrainingStatus.fromValidity(expirationDate, LocalDate.now());
        this.active = true;
    }

    /** Recomputes VALID/EXPIRED from the expiration date. */
    public void refreshStatus(LocalDate reference) {
        this.status = EmployeeTrainingStatus.fromValidity(this.expirationDate, reference);
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    public UUID getId() {
        return id;
    }

    public UUID getEmployeeId() {
        return employeeId;
    }

    public UUID getTrainingId() {
        return trainingId;
    }

    public UUID getRegisteredBy() {
        return registeredBy;
    }

    public LocalDate getCompletionDate() {
        return completionDate;
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public String getInstitution() {
        return institution;
    }

    public EmployeeTrainingStatus getStatus() {
        return status;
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
