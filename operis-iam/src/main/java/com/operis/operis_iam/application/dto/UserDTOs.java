package com.operis.operis_iam.application.dto;

import com.operis.operis_iam.domain.model.ProfileUser;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class UserDTOs {

    // ── Requests ──────────────────────────────────────────

    public record LoginRequest(
            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record CreateUserRequest(
            @NotBlank(message = "Name is required")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 8, message = "Password must have at least 8 characters")
            String password,

            @NotNull(message = "Profile is required")
            ProfileUser profile
    ) {}

    public record UpdateUserRequest(
            @NotBlank(message = "Name is required")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Invalid email")
            String email,

            @NotNull(message = "Profile is required")
            ProfileUser profile
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Size(min = 8, message = "Password must have at least 8 characters")
            String newPassword
    ) {}

    // ── Responses ─────────────────────────────────────────

    public record LoginResponse(
            String token,
            String type,
            String email,
            String profile
    ) {}

    public record UserResponse(
            java.util.UUID id,
            String name,
            String email,
            ProfileUser profile,
            boolean active
    ) {}
}