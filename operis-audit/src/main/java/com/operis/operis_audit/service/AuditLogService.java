package com.operis.operis_audit.service;

import com.operis.operis_audit.domain.AuditLog;
import com.operis.operis_audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    /**
     * Maps each entity name (derived from the Kafka topic) to the payload key
     * that carries the id of the affected aggregate.
     */
    private static final Map<String, String> ENTITY_ID_KEYS = Map.of(
            "user", "userId",
            "employee", "employeeId",
            "employee-epi", "employeeEpiId",
            "epi-request", "requestId",
            "occupational-exam", "occupationalExamId",
            "incident", "incidentId",
            "employee-training", "employeeTrainingId"
    );

    /**
     * Persists an audit entry from a Kafka event. The topic follows the
     * convention {@code <source>.<entity>.<action>} (e.g. core.employee.created).
     */
    public AuditLog record(String topic, Map<String, Object> payload) {
        String[] parts = topic.split("\\.", 3);
        String source = parts.length > 0 ? parts[0].toUpperCase() : "UNKNOWN";
        String entity = parts.length > 1 ? parts[1] : "unknown";
        String action = parts.length > 2 ? parts[2] : "unknown";

        AuditLog auditLog = new AuditLog();
        auditLog.setTopic(topic);
        auditLog.setSource(source);
        auditLog.setEntity(entity);
        auditLog.setAction(action);
        auditLog.setEventType(asString(payload.get("eventType")));
        auditLog.setUserId(extractActor(payload));
        auditLog.setEmail(asString(payload.get("email")));
        auditLog.setProfile(asString(payload.get("profile")));
        auditLog.setIpAddress(asString(payload.get("ipAddress")));
        auditLog.setEntityId(extractEntityId(entity, payload));
        auditLog.setPayload(payload);
        auditLog.setOccurredAt(extractOccurredAt(payload));
        auditLog.setCreatedAt(Instant.now());

        AuditLog saved = auditLogRepository.save(auditLog);
        log.debug("Audit log stored: id={} topic={}", saved.getId(), topic);
        return saved;
    }

    public List<AuditLog> findRecent() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    public List<AuditLog> findByUser(UUID userId) {
        return auditLogRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<AuditLog> findByEntityId(UUID entityId) {
        return auditLogRepository.findByEntityIdOrderByCreatedAtDesc(entityId);
    }

    public List<AuditLog> findByEntity(String entity) {
        return auditLogRepository.findByEntityOrderByCreatedAtDesc(entity);
    }

    public List<AuditLog> findBySource(String source) {
        return auditLogRepository.findBySourceOrderByCreatedAtDesc(source.toUpperCase());
    }

    public AuditLog findById(String id) {
        return auditLogRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "AuditLog not found: " + id));
    }

    private UUID extractActor(Map<String, Object> payload) {
        Object value = payload.getOrDefault("handledBy", payload.get("userId"));
        return asUuid(value);
    }

    private UUID extractEntityId(String entity, Map<String, Object> payload) {
        String key = ENTITY_ID_KEYS.get(entity);
        return key != null ? asUuid(payload.get(key)) : null;
    }

    private Instant extractOccurredAt(Map<String, Object> payload) {
        Object value = payload.get("occurredOn");
        if (value == null) value = payload.get("occurredAt");
        if (value == null) value = payload.get("occuredAt");
        Instant parsed = parseInstant(value);
        return parsed != null ? parsed : Instant.now();
    }

    private Instant parseInstant(Object value) {
        if (value == null) return null;

        try{
            if(value instanceof Number number){
                long timestamp = number.longValue();

                if (timestamp < 1000000000000L) {
                    return Instant.ofEpochSecond(timestamp);
                }

                return Instant.ofEpochMilli(timestamp);
            }
            return Instant.parse(value.toString());
        } catch (Exception e) {
            log.debug("Could not parse instant from '{}': {}", value, e.getMessage());
            return null;
        }
    }

    private String asString(Object value) {
        return value != null ? value.toString() : null;
    }

    private UUID asUuid(Object value) {
        if (value == null) return null;
        try {
            return UUID.fromString(value.toString());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
