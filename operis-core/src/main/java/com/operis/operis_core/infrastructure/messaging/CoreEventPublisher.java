package com.operis.operis_core.infrastructure.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Publishes operis-core domain events to Kafka. Follows the same pattern as
 * operis-iam's IamEventPublisher: non-blocking send with callback logging, and
 * broker failures are logged and swallowed so a Kafka outage never rolls back
 * the business transaction.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class CoreEventPublisher {

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publish(String topic, Object event) {
        try {
            kafkaTemplate.send(topic, event)
                    .whenComplete((result, error) -> {
                        if (error != null) {
                            log.error("Erro ao publicar evento '{}': {}", topic, error.getMessage());
                        } else {
                            log.debug("Evento publicado → topic={} offset={}",
                                    topic, result.getRecordMetadata().offset());
                        }
                    });
        } catch (Exception e) {
            log.error("Kafka indisponível ao publicar '{}': {}", topic, e.getMessage());
        }
    }
}
