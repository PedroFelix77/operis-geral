package com.operis.operis_iam.domain.model;

import java.time.Instant;
import java.util.UUID;

public class User {
    private UUID id;
    private String name;
    private String email;
    private String passwordHash;
    private ProfileUser profile;
    private boolean active;
    private UUID createdBy;
    private Instant createdAt;
    private Instant updatedAt;

    public User(UUID id, String name, String email, String passwordHash, ProfileUser profile, boolean active, UUID createdBy) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.profile = profile;
        this.active = active;
        this.createdBy = createdBy;
    }

    public void desativar() { this.active = false; }
    public void reativar()  { this.active = true; }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public ProfileUser getProfile() {
        return profile;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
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
