package com.operis.operis_iam.domain.events;

import java.time.Instant;
import java.util.UUID;

public record IamUserEvent(
        String eventType, // LOGIN, LOGIN FAILED (FALHOU), CREATED (criado), DEACTIVATED(desativado)
        UUID userId, // null em falha de login
        String email,
        String profile, //null em falha de login
        String ipAddress,
        Instant occuredAt
) {
}
