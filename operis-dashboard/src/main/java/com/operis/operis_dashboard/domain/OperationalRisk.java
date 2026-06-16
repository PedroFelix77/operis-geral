package com.operis.operis_dashboard.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "operational_risks")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class OperationalRisk {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "sector_id", nullable = false)
    private UUID sectorId;

    @Column(name = "reference_period", nullable = false)
    private LocalDate referencePeriod;

    @Column(name = "total_incidents", nullable = false)
    private int totalIncidents;

    @Column(name = "incidents_with_leave", nullable = false)
    private int incidentsWithLeave;

    @Column(name = "total_leave_days", nullable = false)
    private int totalLeaveDays;

    @Column(name = "incident_rate", nullable = false)
    private double incidentRate;

    @Column(name = "sector_compliance_index", nullable = false)
    private double sectorComplianceIndex;

    @Column(name = "risk_score", nullable = false)
    private double riskScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_classification", nullable = false, length = 20)
    private RiskClassification riskClassification;

    @Column(name = "calculated_at", nullable = false)
    private Instant calculatedAt;

    public void update(
            int totalIncidents,
            int incidentsWithLeave,
            int totalLeaveDays,
            double incidentRate,
            double sectorComplianceIndex,
            double riskScore,
            RiskClassification riskClassification
    ) {
        this.totalIncidents = totalIncidents;
        this.incidentsWithLeave = incidentsWithLeave;
        this.totalLeaveDays = totalLeaveDays;
        this.incidentRate = incidentRate;
        this.sectorComplianceIndex = sectorComplianceIndex;
        this.riskScore = riskScore;
        this.riskClassification = riskClassification;
        this.calculatedAt = Instant.now();
    }

    public static OperationalRisk create(
            UUID sectorId,
            LocalDate referencePeriod,
            int totalIncidents,
            int incidentsWithLeave,
            int totalLeaveDays,
            double incidentRate,
            double sectorComplianceIndex,
            double riskScore,
            RiskClassification riskClassification
    ) {
        return OperationalRisk.builder()
                .sectorId(sectorId)
                .referencePeriod(referencePeriod)
                .totalIncidents(totalIncidents)
                .incidentsWithLeave(incidentsWithLeave)
                .totalLeaveDays(totalLeaveDays)
                .incidentRate(incidentRate)
                .sectorComplianceIndex(sectorComplianceIndex)
                .riskScore(riskScore)
                .riskClassification(riskClassification)
                .calculatedAt(Instant.now())
                .build();
    }
}
