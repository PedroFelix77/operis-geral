package com.operis.operis_iam.infrastructure.messaging;

import com.operis.operis_iam.domain.events.IamUserEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class IamEventPublisher {
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public void publish(String topic, IamUserEvent event) {
        try {
            kafkaTemplate.send(topic, event)
                    .whenComplete((result, error) -> {
                        if (error != null) {
                            log.error("Erro ao publicar evento '{}': {}", topic, error.getMessage());
                        } else {
                            log.debug("Evento publicado → topic={} offset={}",
                                    topic,
                                    result.getRecordMetadata().offset());
                        }
                    });
        } catch (Exception e) {
            log.error("Kafka indisponível ao publicar '{}': {}", topic, e.getMessage());
        }
    }
}
