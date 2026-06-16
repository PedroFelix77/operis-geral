package com.operis.operis_dashboard.application.dto;

public record RiskDistributionResponse(
        long totalEvaluated,
        double lowPercent,
        double mediumPercent,
        double highPercent,
        double criticalPercent
) {
}
