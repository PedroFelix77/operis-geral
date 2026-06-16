package com.operis.operis_audit.controller;

import com.operis.operis_audit.domain.AuditLog;
import com.operis.operis_audit.dto.AuditLogResponse;
import com.operis.operis_audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<List<AuditLogResponse>> find(
            @RequestParam(required = false) UUID userId,
            @RequestParam(required = false) UUID entityId,
            @RequestParam(required = false) String entity,
            @RequestParam(required = false) String source) {

        List<AuditLog> result;
        if (userId != null) {
            result = auditLogService.findByUser(userId);
        } else if (entityId != null) {
            result = auditLogService.findByEntityId(entityId);
        } else if (entity != null) {
            result = auditLogService.findByEntity(entity);
        } else if (source != null) {
            result = auditLogService.findBySource(source);
        } else {
            result = auditLogService.findRecent();
        }

        return ResponseEntity.ok(result.stream().map(AuditLogResponse::from).toList());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<AuditLogResponse> findById(@PathVariable String id) {
        return ResponseEntity.ok(AuditLogResponse.from(auditLogService.findById(id)));
    }
}
