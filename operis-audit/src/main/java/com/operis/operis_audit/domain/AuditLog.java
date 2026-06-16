package com.operis.operis_audit.domain;

import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

/**
 * Audit trail document. Stores every relevant domain event consumed from Kafka
 * (operis-iam and operis-core) in MongoDB. The full event payload is kept in
 * {@code payload} for traceability, while the flattened fields enable querying.
 */
@Document(collection = "audit_logs")
@Getter
@Setter
public class AuditLog {

    @Id
    private String id;

    @Field("event_type")
    private String eventType;

    @Indexed
    @Field("source")
    private String source;

    @Field("topic")
    private String topic;

    @Indexed
    @Field("user_id")
    private UUID userId;

    @Field("email")
    private String email;

    @Field("profile")
    private String profile;

    @Indexed
    @Field("entity")
    private String entity;

    @Indexed
    @Field("entity_id")
    private UUID entityId;

    @Field("action")
    private String action;

    @Field("ip_address")
    private String ipAddress;

    @Field("payload")
    private Map<String, Object> payload;

    @Field("occurred_at")
    private Instant occurredAt;

    @Indexed
    @Field("created_at")
    private Instant createdAt;
}
