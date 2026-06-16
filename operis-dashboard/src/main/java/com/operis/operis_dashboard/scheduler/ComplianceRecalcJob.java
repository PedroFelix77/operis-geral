package com.operis.operis_dashboard.scheduler;

import com.operis.operis_dashboard.service.ComplianceCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.dashboard.recalc.enabled", havingValue = "true", matchIfMissing = true)
public class ComplianceRecalcJob {

    private final ComplianceCalculator complianceCalculator;

    @Scheduled(cron = "${app.dashboard.recalc.cron:0 0 2 * * *}")
    public void runNightlyRecalculation() {
        log.info("Iniciando recálculo agendado de conformidade e risco.");
        complianceCalculator.recalculateAll();
    }
}
