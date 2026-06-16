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
 * Consumes user-related events published by operis-iam and persists them as
 * audit logs. Each event is deserialized as a generic map so the audit module
 * does not need to depend on the producer's event classes.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class IamEventConsumer {

    private final AuditLogService auditLogService;

    @KafkaListener(topics = {
            "iam.user.created",
            "iam.user.deactivated",
            "iam.user.reactivated",
            "iam.user.password-changed",
            "iam.user.login",
            "iam.user.login-failed"
    })
    public void onIamEvent(@Payload Map<String, Object> payload,
                           @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        log.debug("IAM event received: topic={}", topic);
        auditLogService.record(topic, payload);
    }
}
