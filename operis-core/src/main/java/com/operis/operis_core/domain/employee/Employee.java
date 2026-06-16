package com.operis.operis_core.domain.employee;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;

/**
 * Aggregate Root: an employee monitored by the system. It may exist without an
 * access account (userId is optional). References Sector, Position and IAM users
 * by identity only (UUID) to keep aggregate boundaries small and decoupled.
 */
public class Employee {

    private UUID id;
    private UUID sectorId;
    private UUID positionId;
    private UUID userId;
    private UUID registeredBy;
    private String name;
    private Cpf cpf;
    private String registrationNumber;
    private LocalDate admissionDate;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    /** Reconstruction from persistence — never raises domain events. */
    public Employee(UUID id, UUID sectorId, UUID positionId, UUID userId, UUID registeredBy,
                    String name, Cpf cpf, String registrationNumber, LocalDate admissionDate,
                    boolean active, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.sectorId = sectorId;
        this.positionId = positionId;
        this.userId = userId;
        this.registeredBy = registeredBy;
        this.name = name;
        this.cpf = cpf;
        this.registrationNumber = registrationNumber;
        this.admissionDate = admissionDate;
        this.active = active;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /** Creation of a brand new employee. Raises {@link EmployeeCreated}. */
    public Employee(UUID sectorId, UUID positionId, UUID userId, UUID registeredBy,
                    String name, Cpf cpf, String registrationNumber, LocalDate admissionDate) {
        this.id = UUID.randomUUID();
        this.sectorId = Objects.requireNonNull(sectorId, "sectorId is required");
        this.positionId = Objects.requireNonNull(positionId, "positionId is required");
        this.userId = userId;
        this.registeredBy = Objects.requireNonNull(registeredBy, "registeredBy is required");
        this.cpf = Objects.requireNonNull(cpf, "cpf is required");
        this.admissionDate = Objects.requireNonNull(admissionDate, "admissionDate is required");
        setName(name);
        this.registrationNumber = normalizeRegistrationNumber(registrationNumber);
        this.active = true;
    }

    public void update(String name, String registrationNumber, UUID sectorId, UUID positionId) {
        setName(name);
        this.registrationNumber = normalizeRegistrationNumber(registrationNumber);
        this.sectorId = Objects.requireNonNull(sectorId, "sectorId is required");
        this.positionId = Objects.requireNonNull(positionId, "positionId is required");
    }

    public void linkUser(UUID userId) {
        this.userId = userId;
    }

    public void deactivate() {
        this.active = false;
    }

    public void reactivate() {
        this.active = true;
    }

    private void setName(String name) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Employee name is required");
        }
        this.name = name.trim();
    }

    private static String normalizeRegistrationNumber(String registrationNumber) {
        if (registrationNumber == null) {
            return null;
        }
        String trimmed = registrationNumber.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public UUID getId() {
        return id;
    }

    public UUID getSectorId() {
        return sectorId;
    }

    public UUID getPositionId() {
        return positionId;
    }

    public UUID getUserId() {
        return userId;
    }

    public UUID getRegisteredBy() {
        return registeredBy;
    }

    public String getName() {
        return name;
    }

    public Cpf getCpf() {
        return cpf;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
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
