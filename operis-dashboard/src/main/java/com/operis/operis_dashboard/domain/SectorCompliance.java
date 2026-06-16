package com.operis.operis_dashboard.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sector_compliance")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class SectorCompliance {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "sector_id", nullable = false)
    private UUID sectorId;

    @Column(name = "sector_name", nullable = false, length = 150)
    private String sectorName;

    @Column(name = "total_employees", nullable = false)
    private int totalEmployees;

    @Column(name = "compliant_employees", nullable = false)
    private int compliantEmployees;

    @Column(name = "perc_epis", nullable = false)
    private double percEpis;

    @Column(name = "perc_trainings", nullable = false)
    private double percTrainings;

    @Column(name = "perc_exams", nullable = false)
    private double percExams;

    @Column(name = "compliance_index", nullable = false)
    private double complianceIndex;

    @Column(name = "calculated_at", nullable = false)
    private Instant calculatedAt;

    public static SectorCompliance create(
            UUID sectorId,
            String sectorName,
            int totalEmployees,
            int compliantEmployees,
            double percEpis,
            double percTrainings,
            double percExams,
            double complianceIndex
    ) {
        return SectorCompliance.builder()
                .sectorId(sectorId)
                .sectorName(sectorName)
                .totalEmployees(totalEmployees)
                .compliantEmployees(compliantEmployees)
                .percEpis(percEpis)
                .percTrainings(percTrainings)
                .percExams(percExams)
                .complianceIndex(complianceIndex)
                .calculatedAt(Instant.now())
                .build();
    }
}
