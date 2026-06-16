package com.operis.operis_audit.consumer;

import com.operis.operis_audit.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Consumes business events published by operis-core and persists them as audit
 * logs. Each event is deserialized as a generic map so the audit module does not
 * need to depend on the producer's event classes.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CoreEventConsumer {

    private final AuditLogService auditLogService;

    @KafkaListener(topics = {
            "core.employee.created",
            "core.employee-epi.assigned",
            "core.employee-epi.returned",
            "core.epi-request.created",
            "core.epi-request.approved",
            "core.epi-request.rejected",
            "core.epi-request.delivered",
            "core.occupational-exam.registered",
            "core.incident.reported",
            "core.employee-training.completed"
    })
    public void onCoreEvent(@Payload Map<String, Object> payload,
                            @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        log.debug("Core event received: topic={}", topic);
        auditLogService.record(topic, payload);
    }
}
