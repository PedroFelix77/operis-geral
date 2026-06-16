package com.operis.operis_dashboard.service;

import com.operis.operis_dashboard.domain.EmployeeCompliance;
import com.operis.operis_dashboard.domain.SectorCompliance;
import com.operis.operis_dashboard.infrastructure.client.CoreApiClient;
import com.operis.operis_dashboard.infrastructure.client.dto.*;
import com.operis.operis_dashboard.repository.EmployeeComplianceRepository;
import com.operis.operis_dashboard.repository.SectorComplianceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ComplianceCalculator {

    static final double COMPLIANCE_THRESHOLD = 80.0;
    static final double WEIGHT_EPIS = 0.40;
    static final double WEIGHT_TRAININGS = 0.30;
    static final double WEIGHT_EXAMS = 0.30;

    private final CoreApiClient coreApiClient;
    private final EmployeeComplianceRepository employeeComplianceRepository;
    private final SectorComplianceRepository sectorComplianceRepository;
    private final RiskScoreCalculator riskScoreCalculator;

    @Transactional
    public void recalculateAll() {
        if (!coreApiClient.isConfigured()) {
            log.warn("Recálculo completo ignorado: configure app.core.service-token (JWT de serviço).");
            return;
        }

        List<CoreEmployeeDto> employees = coreApiClient.fetchActiveEmployees().stream()
                .filter(CoreEmployeeDto::active)
                .toList();

        Map<UUID, String> sectorNames = coreApiClient.fetchSectors().stream()
                .filter(CoreSectorDto::active)
                .collect(Collectors.toMap(CoreSectorDto::id, CoreSectorDto::name));

        List<EmployeeCompliance> latestRecords = new ArrayList<>();

        for (CoreEmployeeDto employee : employees) {
            latestRecords.add(saveEmployeeCompliance(employee));
        }

        aggregateSectors(latestRecords, sectorNames);
        riskScoreCalculator.recalculateAllSectors(sectorNames.keySet());

        log.info("Recálculo de conformidade concluído: {} colaboradores, {} setores.",
                latestRecords.size(), sectorNames.size());
    }

    @Transactional
    public void recalculateEmployee(UUID employeeId) {
        if (!coreApiClient.isConfigured()) {
            return;
        }

        coreApiClient.fetchActiveEmployees().stream()
                .filter(e -> e.id().equals(employeeId) && e.active())
                .findFirst()
                .ifPresent(employee -> {
                    EmployeeCompliance record = saveEmployeeCompliance(employee);
                    Map<UUID, String> sectorNames = coreApiClient.fetchSectors().stream()
                            .filter(CoreSectorDto::active)
                            .collect(Collectors.toMap(CoreSectorDto::id, CoreSectorDto::name));
                    aggregateSectors(List.of(record), sectorNames);
                    riskScoreCalculator.recalculateSector(employee.sectorId());
                });
    }

    private EmployeeCompliance saveEmployeeCompliance(CoreEmployeeDto employee) {
        LocalDate today = LocalDate.now();

        List<CoreEmployeeEpiDto> epis = coreApiClient.fetchEmployeeEpis(employee.id()).stream()
                .filter(CoreEmployeeEpiDto::active)
                .filter(e -> !"RETURNED".equals(e.status()))
                .toList();

        List<CoreEmployeeTrainingDto> trainings = coreApiClient.fetchEmployeeTrainings(employee.id()).stream()
                .filter(CoreEmployeeTrainingDto::active)
                .toList();

        List<CoreOccupationalExamDto> exams = coreApiClient.fetchOccupationalExams(employee.id()).stream()
                .filter(CoreOccupationalExamDto::active)
                .toList();

        int episValid = countValid(epis, today);
        int trainingsValid = countValidTrainings(trainings, today);
        int examsValid = countValidExams(exams, today);

        double index = weightedIndex(
                percentage(episValid, epis.size()),
                percentage(trainingsValid, trainings.size()),
                percentage(examsValid, exams.size())
        );

        EmployeeCompliance record = EmployeeCompliance.create(
                employee.id(),
                employee.sectorId(),
                epis.size(), episValid,
                trainings.size(), trainingsValid,
                exams.size(), examsValid,
                index,
                index >= COMPLIANCE_THRESHOLD
        );

        return employeeComplianceRepository.save(record);
    }

    private void aggregateSectors(List<EmployeeCompliance> records, Map<UUID, String> sectorNames) {
        Map<UUID, List<EmployeeCompliance>> bySector = employeeComplianceRepository.findAllLatest().stream()
                .collect(Collectors.groupingBy(EmployeeCompliance::getSectorId));

        for (Map.Entry<UUID, List<EmployeeCompliance>> entry : bySector.entrySet()) {
            UUID sectorId = entry.getKey();
            List<EmployeeCompliance> sectorRecords = entry.getValue();

            int total = sectorRecords.size();
            int compliant = (int) sectorRecords.stream().filter(EmployeeCompliance::isCompliant).count();

            double avgEpis = average(sectorRecords.stream().map(EmployeeCompliance::getPercEpis).toList());
            double avgTrainings = average(sectorRecords.stream().map(EmployeeCompliance::getPercTrainings).toList());
            double avgExams = average(sectorRecords.stream().map(EmployeeCompliance::getPercExams).toList());
            double avgIndex = average(sectorRecords.stream().map(EmployeeCompliance::getComplianceIndex).toList());

            sectorComplianceRepository.save(SectorCompliance.create(
                    sectorId,
                    sectorNames.getOrDefault(sectorId, "Setor " + sectorId),
                    total,
                    compliant,
                    avgEpis,
                    avgTrainings,
                    avgExams,
                    avgIndex
            ));
        }
    }

    static double weightedIndex(double percEpis, double percTrainings, double percExams) {
        return (percEpis * WEIGHT_EPIS) + (percTrainings * WEIGHT_TRAININGS) + (percExams * WEIGHT_EXAMS);
    }

    static double percentage(int valid, int total) {
        if (total == 0) {
            return 100.0;
        }
        return (valid * 100.0) / total;
    }

    private static double average(List<Double> values) {
        if (values.isEmpty()) {
            return 0.0;
        }
        return values.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
    }

    private static int countValid(List<CoreEmployeeEpiDto> items, LocalDate today) {
        return (int) items.stream()
                .filter(i -> i.expirationDate() != null && !i.expirationDate().isBefore(today))
                .filter(i -> !"EXPIRED".equals(i.status()))
                .count();
    }

    private static int countValidTrainings(List<CoreEmployeeTrainingDto> items, LocalDate today) {
        return (int) items.stream()
                .filter(i -> i.expirationDate() != null && !i.expirationDate().isBefore(today))
                .filter(i -> !"EXPIRED".equals(i.status()))
                .count();
    }

    private static int countValidExams(List<CoreOccupationalExamDto> items, LocalDate today) {
        return (int) items.stream()
                .filter(i -> i.expirationDate() != null && !i.expirationDate().isBefore(today))
                .filter(i -> !"UNFIT".equals(i.result()))
                .count();
    }
}
