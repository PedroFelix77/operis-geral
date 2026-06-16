package com.operis.operis_core.domain.employeeepi;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: assignment of an EPI to an employee with validity control and
 * a return lifecycle. Junction with attributes (never a plain @ManyToMany).
 * References Employee and Epi by identity (UUID).
 */
public class EmployeeEpi {

    private UUID id;
    private UUID employeeId;
    private UUID epiId;
    private UUID registeredBy;
    private LocalDate deliveryDate;
    private LocalDate expirationDate;
    private EmployeeEpiStatus status;
    private String notes;
    private Instant returnedAt;
    private EpiReturnReason returnReason;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence — never raises domain events. */
    public EmployeeEpi(UUID id, UUID employeeId, UUID epiId, UUID registeredBy,
                       LocalDate deliveryDate, LocalDate expirationDate, EmployeeEpiStatus status,
                       String notes, Instant returnedAt, EpiReturnReason returnReason,
                       boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.epiId = epiId;
        this.registeredBy = registeredBy;
        this.deliveryDate = deliveryDate;
        this.expirationDate = expirationDate;
        this.status = status;
        this.notes = notes;
        this.returnedAt = returnedAt;
        this.returnReason = returnReason;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New assignment. Raises {@link EpiAssign                                                                                                 edToEmployee}. */
    public EmployeeEpi(UUID employeeId, UUID epiId, UUID registeredBy,
                       LocalDate deliveryDate, LocalDate expirationDate, String notes) {
        this.id = UUID.randomUUID();
        this.employeeId = Objects.requireNonNull(employeeId, "employeeId is required");
        this.epiId = Objects.requireNonNull(epiId, "epiId is required");
        this.registeredBy = Objects.requireNonNull(registeredBy, "registeredBy is required");
        this.deliveryDate = Objects.requireNonNull(deliveryDate, "deliveryDate is required");
        this.expirationDate = Objects.requireNonNull(expirationDate, "expirationDate is required");
        if (expirationDate.isBefore(deliveryDate)) {
            throw new IllegalArgumentException("expirationDate must be on or after deliveryDate");
        }
        this.notes = notes;
        this.status = EmployeeEpiStatus.fromValidity(expirationDate, LocalDate.now());
        this.active = true;
    }

    /** Registers the return of the EPI, enforcing it can only be returned once. */
    public void registerReturn(EpiReturnReason reason) {
        if (this.status == EmployeeEpiStatus.RETURNED) {
            throw new IllegalArgumentException("EPI assignment has already been returned");
        }
        this.returnReason = Objects.requireNonNull(reason, "return reason is required");
        this.returnedAt = Instant.now();
        this.status = EmployeeEpiStatus.RETURNED;
    }

    /** Recomputes VALID/EXPIRED from the expiration date, unless already returned. */
    public void refreshStatus(LocalDate reference) {
        if (this.status == EmployeeEpiStatus.RETURNED) {
            return;
        }
        this.status = EmployeeEpiStatus.fromValidity(this.expirationDate, reference);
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

    public UUID getEpiId() {
        return epiId;
    }

    public UUID getRegisteredBy() {
        return registeredBy;
    }

    public LocalDate getDeliveryDate() {
        return deliveryDate;
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public EmployeeEpiStatus getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }

    public Instant getReturnedAt() {
        return returnedAt;
    }

    public EpiReturnReason getReturnReason() {
        return returnReason;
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
