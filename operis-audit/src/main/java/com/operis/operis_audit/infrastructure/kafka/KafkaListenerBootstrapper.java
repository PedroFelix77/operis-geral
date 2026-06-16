package com.operis.operis_audit.infrastructure.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.admin.AdminClient;
import org.apache.kafka.clients.admin.AdminClientConfig;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.kafka.config.KafkaListenerEndpointRegistry;
import org.springframework.kafka.listener.MessageListenerContainer;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Inicia os {@code @KafkaListener} somente quando o broker está acessível,
 * evitando o loop de reconexão do NetworkClient com Kafka offline.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.kafka.listeners.enabled", havingValue = "true", matchIfMissing = true)
public class KafkaListenerBootstrapper {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    @Value("${app.kafka.listener.retry-interval-ms:30000}")
    private long retryIntervalMs;

    private final KafkaListenerEndpointRegistry registry;
    private final AtomicBoolean listenersRunning = new AtomicBoolean(false);
    private final AtomicBoolean warnedUnavailable = new AtomicBoolean(false);

    @EventListener(ApplicationReadyEvent.class)
    public void onApplicationReady() {
        tryStartListeners();
    }

    @Scheduled(fixedDelayString = "${app.kafka.listener.retry-interval-ms:30000}")
    public void scheduledRetry() {
        if (!listenersRunning.get()) {
            tryStartListeners();
        }
    }

    private void tryStartListeners() {
        if (listenersRunning.get()) {
            return;
        }

        if (!isKafkaReachable()) {
            if (warnedUnavailable.compareAndSet(false, true)) {
                log.warn("Kafka indisponível em {}. Consumers do audit aguardando broker (tentativa a cada {}ms).",
                        bootstrapServers, retryIntervalMs);
            } else {
                log.debug("Kafka ainda indisponível. Próxima tentativa em {}ms.", retryIntervalMs);
            }
            return;
        }

        registry.getListenerContainers().forEach(this::startContainer);
        listenersRunning.set(true);
        log.info("Kafka disponível. Consumers do operis-audit iniciados.");
    }

    private void startContainer(MessageListenerContainer container) {
        if (!container.isRunning()) {
            container.start();
            log.debug("Consumer iniciado: {}", container.getListenerId());
        }
    }

    private boolean isKafkaReachable() {
        Map<String, Object> config = new HashMap<>();
        config.put(AdminClientConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        config.put(AdminClientConfig.REQUEST_TIMEOUT_MS_CONFIG, 3_000);
        config.put(AdminClientConfig.DEFAULT_API_TIMEOUT_MS_CONFIG, 3_000);

        try (AdminClient client = AdminClient.create(config)) {
            client.describeCluster().nodes().get(3, TimeUnit.SECONDS);
            return true;
        } catch (Exception e) {
            log.debug("Kafka não alcançável: {}", e.getMessage());
            return false;
        }
    }
}
