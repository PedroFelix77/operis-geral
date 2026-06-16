package com.operis.operis_dashboard.controller;

import com.operis.operis_dashboard.application.dto.*;
import com.operis.operis_dashboard.service.ComplianceCalculator;
import com.operis.operis_dashboard.service.DashboardQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardQueryService dashboardQueryService;
    private final ComplianceCalculator complianceCalculator;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> summary() {
        return ResponseEntity.ok(dashboardQueryService.getSummary());
    }

    @GetMapping("/conformidade/setores")
    public ResponseEntity<List<SectorComplianceResponse>> sectorCompliance() {
        return ResponseEntity.ok(dashboardQueryService.getSectorCompliance());
    }

    @GetMapping("/riscos/distribuicao")
    public ResponseEntity<RiskDistributionResponse> riskDistribution() {
        return ResponseEntity.ok(dashboardQueryService.getRiskDistribution());
    }

    @GetMapping("/alertas")
    public ResponseEntity<List<DashboardAlertResponse>> alerts(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(dashboardQueryService.getAlerts(limit));
    }

    @GetMapping("/incidentes/recentes")
    public ResponseEntity<List<RecentIncidentResponse>> recentIncidents(
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(dashboardQueryService.getRecentIncidents(limit));
    }

    @PostMapping("/recalculate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<Void> recalculate() {
        complianceCalculator.recalculateAll();
        return ResponseEntity.accepted().build();
    }
}
