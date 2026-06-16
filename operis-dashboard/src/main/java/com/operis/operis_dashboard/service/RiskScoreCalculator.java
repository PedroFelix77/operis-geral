package com.operis.operis_dashboard.service;

import com.operis.operis_dashboard.domain.OperationalRisk;
import com.operis.operis_dashboard.domain.RiskClassification;
import com.operis.operis_dashboard.domain.SectorCompliance;
import com.operis.operis_dashboard.infrastructure.client.CoreApiClient;
import com.operis.operis_dashboard.infrastructure.client.dto.CoreIncidentDto;
import com.operis.operis_dashboard.repository.OperationalRiskRepository;
import com.operis.operis_dashboard.repository.SectorComplianceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RiskScoreCalculator {

    private final CoreApiClient coreApiClient;
    private final SectorComplianceRepository sectorComplianceRepository;
    private final OperationalRiskRepository operationalRiskRepository;

    @Transactional
    public void recalculateAllSectors(Collection<UUID> sectorIds) {
        sectorIds.forEach(this::recalculateSector);
    }

    @Transactional
    public void recalculateSector(UUID sectorId) {
        LocalDate referencePeriod = YearMonth.now().atDay(1);

        SectorCompliance sector = sectorComplianceRepository
                .findFirstBySectorIdOrderByCalculatedAtDesc(sectorId)
                .orElse(null);

        double complianceIndex = sector != null ? sector.getComplianceIndex() : 100.0;
        int totalEmployees = sector != null ? sector.getTotalEmployees() : 0;

        List<CoreIncidentDto> incidents = coreApiClient.fetchIncidents(sectorId).stream()
                .filter(CoreIncidentDto::active)
                .filter(i -> isInCurrentMonth(i.occurrenceDate()))
                .toList();

        int totalIncidents = incidents.size();
        int incidentsWithLeave = (int) incidents.stream()
                .filter(i -> "ACCIDENT_WITH_LEAVE".equals(i.classification()) || "FATAL".equals(i.classification()))
                .count();

        double incidentRate = totalEmployees > 0
                ? (totalIncidents * 100.0) / totalEmployees
                : 0.0;

        double riskScore = calculateRiskScore(complianceIndex, incidentRate);
        RiskClassification classification = classify(riskScore);

        operationalRiskRepository
                .findBySectorIdAndReferencePeriod(sectorId, referencePeriod)
                .ifPresentOrElse(
                        risk -> {
                            risk.update(totalIncidents, incidentsWithLeave, 0, incidentRate,
                                    complianceIndex, riskScore, classification);
                            operationalRiskRepository.save(risk);
                        },
                        () -> operationalRiskRepository.save(OperationalRisk.create(
                                sectorId,
                                referencePeriod,
                                totalIncidents,
                                incidentsWithLeave,
                                0,
                                incidentRate,
                                complianceIndex,
                                riskScore,
                                classification
                        ))
                );
    }

    static double calculateRiskScore(double complianceIndex, double incidentRate) {
        double nonComplianceFactor = (100.0 - complianceIndex) * 0.6;
        double incidentFactor = Math.min(incidentRate * 5.0, 40.0);
        return Math.min(100.0, nonComplianceFactor + incidentFactor);
    }

    static RiskClassification classify(double riskScore) {
        if (riskScore < 25) {
            return RiskClassification.BAIXO;
        }
        if (riskScore < 50) {
            return RiskClassification.MEDIO;
        }
        if (riskScore < 75) {
            return RiskClassification.ALTO;
        }
        return RiskClassification.CRITICO;
    }

    private static boolean isInCurrentMonth(LocalDate date) {
        if (date == null) {
            return false;
        }
        return YearMonth.from(date).equals(YearMonth.now());
    }
}
