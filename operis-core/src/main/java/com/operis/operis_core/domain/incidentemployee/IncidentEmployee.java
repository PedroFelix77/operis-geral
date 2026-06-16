package com.operis.operis_core.domain.incidentemployee;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: how a specific employee was involved in an incident (victim,
 * witness or directly responsible) plus clinical/leave details. Enriched
 * junction with a UNIQUE(incident_id, employee_id) rule. References Incident and
 * Employee by identity (UUID).
 */
public class IncidentEmployee {

    private UUID id;
    private UUID incidentId;
    private UUID employeeId;
    private IncidentRole role;
    private boolean hadInjury;
    private String injuryDescription;
    private String affectedBodyPart;
    private boolean hadLeave;
    private Integer leaveDays;
    private LocalDate expectedReturnDate;
    private String observations;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence. */
    public IncidentEmployee(UUID id, UUID incidentId, UUID employeeId, IncidentRole role,
                            boolean hadInjury, String injuryDescription, String affectedBodyPart,
                            boolean hadLeave, Integer leaveDays, LocalDate expectedReturnDate,
                            String observations, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.incidentId = incidentId;
        this.employeeId = employeeId;
        this.role = role;
        this.hadInjury = hadInjury;
        this.injuryDescription = injuryDescription;
        this.affectedBodyPart = affectedBodyPart;
        this.hadLeave = hadLeave;
        this.leaveDays = leaveDays;
        this.expectedReturnDate = expectedReturnDate;
        this.observations = observations;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** New involvement record. */
    public IncidentEmployee(UUID incidentId, UUID employeeId, IncidentRole role,
                            boolean hadInjury, String injuryDescription, String affectedBodyPart,
                            boolean hadLeave, Integer leaveDays, LocalDate expectedReturnDate,
                            String observations) {
        this.id = UUID.randomUUID();
        this.incidentId = Objects.requireNonNull(incidentId, "incidentId is required");
        this.employeeId = Objects.requireNonNull(employeeId, "employeeId is required");
        this.role = Objects.requireNonNull(role, "role is required");
        applyDetails(hadInjury, injuryDescription, affectedBodyPart, hadLeave, leaveDays, expectedReturnDate, observations);
    }

    public void update(IncidentRole role, boolean hadInjury, String injuryDescription, String affectedBodyPart,
                       boolean hadLeave, Integer leaveDays, LocalDate expectedReturnDate, String observations) {
        this.role = Objects.requireNonNull(role, "role is required");
        applyDetails(hadInjury, injuryDescription, affectedBodyPart, hadLeave, leaveDays, expectedReturnDate, observations);
    }

    private void applyDetails(boolean hadInjury, String injuryDescription, String affectedBodyPart,
                              boolean hadLeave, Integer leaveDays, LocalDate expectedReturnDate, String observations) {
        if (leaveDays != null && leaveDays < 0) {
            throw new IllegalArgumentException("leaveDays cannot be negative");
        }
        this.hadInjury = hadInjury;
        this.injuryDescription = injuryDescription;
        this.affectedBodyPart = affectedBodyPart;
        this.hadLeave = hadLeave;
        this.leaveDays = leaveDays;
        this.expectedReturnDate = expectedReturnDate;
        this.observations = observations;
    }

    public UUID getId() {
        return id;
    }

    public UUID getIncidentId() {
        return incidentId;
    }

    public UUID getEmployeeId() {
        return employeeId;
    }

    public IncidentRole getRole() {
        return role;
    }

    public boolean isHadInjury() {
        return hadInjury;
    }

    public String getInjuryDescription() {
        return injuryDescription;
    }

    public String getAffectedBodyPart() {
        return affectedBodyPart;
    }

    public boolean isHadLeave() {
        return hadLeave;
    }

    public Integer getLeaveDays() {
        return leaveDays;
    }

    public LocalDate getExpectedReturnDate() {
        return expectedReturnDate;
    }

    public String getObservations() {
        return observations;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
