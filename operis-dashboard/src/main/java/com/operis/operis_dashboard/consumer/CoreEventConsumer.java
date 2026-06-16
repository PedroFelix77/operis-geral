package com.operis.operis_dashboard.consumer;

import com.operis.operis_dashboard.service.ComplianceCalculator;
import com.operis.operis_dashboard.service.RiskScoreCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class CoreEventConsumer {

    private final ComplianceCalculator complianceCalculator;
    private final RiskScoreCalculator riskScoreCalculator;

    @KafkaListener(
            topics = {
                    "core.employee.created",
                    "core.employee-epi.assigned",
                    "core.employee-epi.returned",
                    "core.occupational-exam.registered",
                    "core.employee-training.completed"
            },
            groupId = "operis-dashboard-group"
    )
    public void onEmployeeComplianceEvent(@Payload Map<String, Object> payload,
                                          @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        UUID employeeId = extractUuid(payload, "employeeId");
        if (employeeId == null) {
            log.debug("Evento {} sem employeeId — ignorado pelo dashboard", topic);
            return;
        }
        log.debug("Recalculando conformidade do colaborador {} (topic={})", employeeId, topic);
        complianceCalculator.recalculateEmployee(employeeId);
    }

    @KafkaListener(topics = "core.incident.reported", groupId = "operis-dashboard-group")
    public void onIncidentReported(@Payload Map<String, Object> payload,
                                   @Header(KafkaHeaders.RECEIVED_TOPIC) String topic) {
        UUID sectorId = extractUuid(payload, "sectorId");
        if (sectorId == null) {
            log.debug("Evento {} sem sectorId — ignorado pelo dashboard", topic);
            return;
        }
        log.debug("Recalculando risco do setor {} (topic={})", sectorId, topic);
        riskScoreCalculator.recalculateSector(sectorId);
    }

    private static UUID extractUuid(Map<String, Object> payload, String key) {
        Object value = payload.get(key);
        if (value == null) {
            return null;
        }
        return UUID.fromString(value.toString());
    }
}
