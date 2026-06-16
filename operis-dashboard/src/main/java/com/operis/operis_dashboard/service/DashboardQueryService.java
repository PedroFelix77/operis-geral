package com.operis.operis_dashboard.service;

import com.operis.operis_dashboard.application.dto.*;
import com.operis.operis_dashboard.domain.EmployeeCompliance;
import com.operis.operis_dashboard.domain.OperationalRisk;
import com.operis.operis_dashboard.domain.RiskClassification;
import com.operis.operis_dashboard.infrastructure.client.CoreApiClient;
import com.operis.operis_dashboard.infrastructure.client.dto.CoreEmployeeDto;
import com.operis.operis_dashboard.infrastructure.client.dto.CoreIncidentDto;
import com.operis.operis_dashboard.repository.EmployeeComplianceRepository;
import com.operis.operis_dashboard.repository.OperationalRiskRepository;
import com.operis.operis_dashboard.repository.SectorComplianceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardQueryService {

    private final EmployeeComplianceRepository employeeComplianceRepository;
    private final SectorComplianceRepository sectorComplianceRepository;
    private final OperationalRiskRepository operationalRiskRepository;
    private final CoreApiClient coreApiClient;

    public DashboardSummaryResponse getSummary() {
        List<EmployeeCompliance> latest = employeeComplianceRepository.findAllLatest();

        long total = latest.size();
        double overallCompliance = latest.stream()
                .mapToDouble(EmployeeCompliance::getComplianceIndex)
                .average()
                .orElse(0.0);

        long incidentsThisMonth = countIncidentsThisMonth();
        long expiringEpis = latest.stream()
                .mapToLong(e -> Math.max(0, e.getEpisTotal() - e.getEpisValid()))
                .sum();

        return new DashboardSummaryResponse(total, round(overallCompliance), incidentsThisMonth, expiringEpis);
    }

    public List<SectorComplianceResponse> getSectorCompliance() {
        return sectorComplianceRepository.findAllLatest().stream()
                .map(s -> new SectorComplianceResponse(s.getSectorId(), s.getSectorName(), round(s.getComplianceIndex())))
                .toList();
    }

    public RiskDistributionResponse getRiskDistribution() {
        LocalDate period = YearMonth.now().atDay(1);
        List<OperationalRisk> risks = operationalRiskRepository.findByReferencePeriod(period);

        if (risks.isEmpty()) {
            return new RiskDistributionResponse(0, 0, 0, 0, 0);
        }

        long total = risks.size();
        Map<RiskClassification, Long> counts = risks.stream()
                .collect(Collectors.groupingBy(OperationalRisk::getRiskClassification, Collectors.counting()));

        return new RiskDistributionResponse(
                total,
                percent(counts.getOrDefault(RiskClassification.BAIXO, 0L), total),
                percent(counts.getOrDefault(RiskClassification.MEDIO, 0L), total),
                percent(counts.getOrDefault(RiskClassification.ALTO, 0L), total),
                percent(counts.getOrDefault(RiskClassification.CRITICO, 0L), total)
        );
    }

    public List<DashboardAlertResponse> getAlerts(int limit) {
        Map<UUID, String> employeeNames = coreApiClient.fetchActiveEmployees().stream()
                .collect(Collectors.toMap(CoreEmployeeDto::id, CoreEmployeeDto::name));

        return employeeComplianceRepository.findAllLatest().stream()
                .filter(e -> !e.isCompliant())
                .map(e -> toAlert(e, employeeNames.getOrDefault(e.getEmployeeId(), "Colaborador")))
                .limit(limit)
                .toList();
    }

    public List<RecentIncidentResponse> getRecentIncidents(int limit) {
        Map<UUID, String> sectorNames = sectorComplianceRepository.findAllLatest().stream()
                .collect(Collectors.toMap(
                        s -> s.getSectorId(),
                        s -> s.getSectorName(),
                        (a, b) -> a
                ));

        return coreApiClient.fetchIncidents(null).stream()
                .filter(CoreIncidentDto::active)
                .sorted(Comparator.comparing(CoreIncidentDto::occurrenceDate, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(limit)
                .map(i -> new RecentIncidentResponse(
                        i.id(),
                        i.title(),
                        i.sectorId(),
                        sectorNames.getOrDefault(i.sectorId(), "—"),
                        i.occurrenceDate(),
                        mapIncidentStatus(i.classification())
                ))
                .toList();
    }

    private DashboardAlertResponse toAlert(EmployeeCompliance compliance, String name) {
        if (compliance.getPercExams() < ComplianceCalculator.COMPLIANCE_THRESHOLD) {
            return new DashboardAlertResponse(compliance.getEmployeeId(), name,
                    "Exame ocupacional pendente ou vencido", "critical");
        }
        if (compliance.getPercTrainings() < ComplianceCalculator.COMPLIANCE_THRESHOLD) {
            return new DashboardAlertResponse(compliance.getEmployeeId(), name,
                    "Treinamento obrigatório pendente", "warning");
        }
        return new DashboardAlertResponse(compliance.getEmployeeId(), name,
                "EPI pendente ou vencendo em breve", "warning");
    }

    private long countIncidentsThisMonth() {
        YearMonth current = YearMonth.now();
        return coreApiClient.fetchIncidents(null).stream()
                .filter(CoreIncidentDto::active)
                .filter(i -> i.occurrenceDate() != null && YearMonth.from(i.occurrenceDate()).equals(current))
                .count();
    }

    private static String mapIncidentStatus(String classification) {
        return switch (classification) {
            case "NEAR_MISS" -> "Em Análise";
            case "ACCIDENT_WITHOUT_LEAVE" -> "Aguardando DOCs";
            case "ACCIDENT_WITH_LEAVE", "FATAL" -> "Crítico";
            default -> "Resolvido";
        };
    }

    private static double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private static double percent(long count, long total) {
        if (total == 0) {
            return 0.0;
        }
        return round((count * 100.0) / total);
    }
}
