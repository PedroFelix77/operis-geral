package com.operis.operis_dashboard.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "employee_compliance")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class EmployeeCompliance {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "employee_id", nullable = false)
    private UUID employeeId;

    @Column(name = "sector_id", nullable = false)
    private UUID sectorId;

    @Column(name = "epis_total", nullable = false)
    private int episTotal;

    @Column(name = "epis_valid", nullable = false)
    private int episValid;

    @Column(name = "trainings_total", nullable = false)
    private int trainingsTotal;

    @Column(name = "trainings_valid", nullable = false)
    private int trainingsValid;

    @Column(name = "exams_total", nullable = false)
    private int examsTotal;

    @Column(name = "exams_valid", nullable = false)
    private int examsValid;

    @Column(name = "perc_epis", nullable = false)
    private double percEpis;

    @Column(name = "perc_trainings", nullable = false)
    private double percTrainings;

    @Column(name = "perc_exams", nullable = false)
    private double percExams;

    @Column(name = "compliance_index", nullable = false)
    private double complianceIndex;

    @Column(nullable = false)
    private boolean compliant;

    @Column(name = "calculated_at", nullable = false)
    private Instant calculatedAt;

    public static EmployeeCompliance create(
            UUID employeeId,
            UUID sectorId,
            int episTotal, int episValid,
            int trainingsTotal, int trainingsValid,
            int examsTotal, int examsValid,
            double complianceIndex,
            boolean compliant
    ) {
        return EmployeeCompliance.builder()
                .employeeId(employeeId)
                .sectorId(sectorId)
                .episTotal(episTotal)
                .episValid(episValid)
                .trainingsTotal(trainingsTotal)
                .trainingsValid(trainingsValid)
                .examsTotal(examsTotal)
                .examsValid(examsValid)
                .percEpis(percentage(episValid, episTotal))
                .percTrainings(percentage(trainingsValid, trainingsTotal))
                .percExams(percentage(examsValid, examsTotal))
                .complianceIndex(complianceIndex)
                .compliant(compliant)
                .calculatedAt(Instant.now())
                .build();
    }

    private static double percentage(int valid, int total) {
        if (total == 0) {
            return 100.0;
        }
        return (valid * 100.0) / total;
    }
}
