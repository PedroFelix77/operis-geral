package com.operis.operis_core.application.training;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public record CreateTrainingRequest(
        @NotBlank(message = "name is required")
        String name,

        String description,

        @PositiveOrZero(message = "workload cannot be negative")
        Integer workload,

        @NotNull(message = "validityDays is required")
        @Positive(message = "validityDays must be greater than zero")
        Integer validityDays,

        boolean mandatory
) {}
