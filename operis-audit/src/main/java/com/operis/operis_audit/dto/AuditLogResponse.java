package com.operis.operis_audit.dto;

import com.operis.operis_audit.domain.AuditLog;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record AuditLogResponse(
        String id,
        String source,
        String topic,
        String eventType,
        String entity,
        UUID entityId,
        String action,
        UUID userId,
        String email,
        String profile,
        String ipAddress,
        Map<String, Object> payload,
        Instant occurredAt,
        Instant createdAt
) {
    public static AuditLogResponse from(AuditLog log) {
        return new AuditLogResponse(
                log.getId(),
                log.getSource(),
                log.getTopic(),
                log.getEventType(),
                log.getEntity(),
                log.getEntityId(),
                log.getAction(),
                log.getUserId(),
                log.getEmail(),
                log.getProfile(),
                log.getIpAddress(),
                log.getPayload(),
                log.getOccurredAt(),
                log.getCreatedAt()
        );
    }
}
