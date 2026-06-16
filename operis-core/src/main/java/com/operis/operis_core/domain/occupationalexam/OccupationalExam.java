package com.operis.operis_core.domain.occupationalexam;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: an occupational health exam (ASO) of an employee, with expiry
 * control. Operational record; references Employee by identity (UUID).
 */
public class OccupationalExam {

    private UUID id;
    private UUID employeeId;
    private UUID registeredBy;
    private OccupationalExamType type;
    private LocalDate completionDate;
    private LocalDate expirationDate;
    private OccupationalExamResult result;
    private String doctorName;
    private String doctorCrm;
    private String observations;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public OccupationalExam(UUID id, UUID employeeId, UUID registeredBy, OccupationalExamType type,
                            LocalDate completionDate, LocalDate expirationDate, OccupationalExamResult result,
                            String doctorName, String doctorCrm, String observations,
                            boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.registeredBy = registeredBy;
        this.type = type;
        this.completionDate = completionDate;
        this.expirationDate = expirationDate;
        this.result = result;
        this.doctorName = doctorName;
        this.doctorCrm = doctorCrm;
        this.observations = observations;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New exam record. */
    public OccupationalExam(UUID employeeId, UUID registeredBy, OccupationalExamType type,
                            LocalDate completionDate, LocalDate expirationDate, OccupationalExamResult result,
                            String doctorName, String doctorCrm, String observations) {
        this.id = UUID.randomUUID();
        this.employeeId = Objects.requireNonNull(employeeId, "employeeId is required");
        this.registeredBy = Objects.requireNonNull(registeredBy, "registeredBy is required");
        this.type = Objects.requireNonNull(type, "type is required");
        this.result = Objects.requireNonNull(result, "result is required");
        this.completionDate = Objects.requireNonNull(completionDate, "completionDate is required");
        this.expirationDate = Objects.requireNonNull(expirationDate, "expirationDate is required");
        if (expirationDate.isBefore(completionDate)) {
            throw new IllegalArgumentException("expirationDate must be on or after completionDate");
        }
        this.doctorName = doctorName;
        this.doctorCrm = doctorCrm;
        this.observations = observations;
        this.active = true;
    }

    public void update(OccupationalExamType type, LocalDate completionDate, LocalDate expirationDate,
                       OccupationalExamResult result, String doctorName, String doctorCrm, String observations) {
        this.type = Objects.requireNonNull(type, "type is required");
        this.result = Objects.requireNonNull(result, "result is required");
        this.completionDate = Objects.requireNonNull(completionDate, "completionDate is required");
        this.expirationDate = Objects.requireNonNull(expirationDate, "expirationDate is required");
        if (expirationDate.isBefore(completionDate)) {
            throw new IllegalArgumentException("expirationDate must be on or after completionDate");
        }
        this.doctorName = doctorName;
        this.doctorCrm = doctorCrm;
        this.observations = observations;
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

    public UUID getRegisteredBy() {
        return registeredBy;
    }

    public OccupationalExamType getType() {
        return type;
    }

    public LocalDate getCompletionDate() {
        return completionDate;
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public OccupationalExamResult getResult() {
        return result;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public String getDoctorCrm() {
        return doctorCrm;
    }

    public String getObservations() {
        return observations;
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
