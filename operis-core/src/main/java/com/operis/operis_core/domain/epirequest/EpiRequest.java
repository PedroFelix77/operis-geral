package com.operis.operis_core.domain.epirequest;

import java.time.Instant;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: an EPI exchange/replacement request opened by an employee
 * (anonymously, identified by CPF) and handled by a manager/technician.
 * Enforces the lifecycle PENDING -> APPROVED -> DELIVERED, or PENDING -> REJECTED.
 * References Employee and Epi by identity (UUID).
 */
public class EpiRequest {

    private UUID id;
    private UUID employeeId;
    private UUID epiId;
    private String reason;
    private EpiRequestStatus status;
    private String responseNote;
    private UUID handledBy;
    private Instant handledAt;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence — never raises domain events. */
    public EpiRequest(UUID id, UUID employeeId, UUID epiId, String reason, EpiRequestStatus status,
                      String responseNote, UUID handledBy, Instant handledAt,
                      Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.epiId = epiId;
        this.reason = reason;
        this.status = status;
        this.responseNote = responseNote;
        this.handledBy = handledBy;
        this.handledAt = handledAt;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New (public) request. Raises {@link EpiRequestCreated}. */
    public EpiRequest(UUID employeeId, UUID epiId, String reason) {
        this.id = UUID.randomUUID();
        this.employeeId = Objects.requireNonNull(employeeId, "employeeId is required");
        this.epiId = Objects.requireNonNull(epiId, "epiId is required");
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("reason is required");
        }
        this.reason = reason.trim();
        this.status = EpiRequestStatus.PENDING;
    }

    public void approve(UUID handledBy, String responseNote) {
        requireStatus(EpiRequestStatus.PENDING, "approved");
        markHandled(EpiRequestStatus.APPROVED, handledBy, responseNote);
    }

    public void reject(UUID handledBy, String responseNote) {
        requireStatus(EpiRequestStatus.PENDING, "rejected");
        markHandled(EpiRequestStatus.REJECTED, handledBy, responseNote);
    }

    public void deliver(UUID handledBy) {
        requireStatus(EpiRequestStatus.APPROVED, "delivered");
        markHandled(EpiRequestStatus.DELIVERED, handledBy, this.responseNote);
    }

    private void markHandled(EpiRequestStatus newStatus, UUID handledBy, String responseNote) {
        this.status = newStatus;
        this.handledBy = Objects.requireNonNull(handledBy, "handledBy is required");
        this.handledAt = Instant.now();
        this.responseNote = responseNote;
    }

    private void requireStatus(EpiRequestStatus expected, String action) {
        if (this.status != expected) {
            throw new IllegalArgumentException(
                    "EPI request in status " + this.status + " cannot be " + action);
        }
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

    public String getReason() {
        return reason;
    }

    public EpiRequestStatus getStatus() {
        return status;
    }

    public String getResponseNote() {
        return responseNote;
    }

    public UUID getHandledBy() {
        return handledBy;
    }

    public Instant getHandledAt() {
        return handledAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
