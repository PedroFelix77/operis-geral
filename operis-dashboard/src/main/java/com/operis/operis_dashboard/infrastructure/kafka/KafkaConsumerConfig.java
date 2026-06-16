package com.operis.operis_dashboard.infrastructure.kafka;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration
@EnableScheduling
@ConditionalOnProperty(name = "app.kafka.listeners.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaConsumerConfig {
}
