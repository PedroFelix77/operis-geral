package com.operis.operis_audit.repository;

import com.operis.operis_audit.domain.AuditLog;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.UUID;

public interface AuditLogRepository extends MongoRepository<AuditLog, String> {

    List<AuditLog> findTop100ByOrderByCreatedAtDesc();

    List<AuditLog> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<AuditLog> findByEntityIdOrderByCreatedAtDesc(UUID entityId);

    List<AuditLog> findByEntityOrderByCreatedAtDesc(String entity);

    List<AuditLog> findBySourceOrderByCreatedAtDesc(String source);
}
