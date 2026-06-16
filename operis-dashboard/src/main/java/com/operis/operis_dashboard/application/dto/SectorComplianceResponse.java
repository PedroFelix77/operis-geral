package com.operis.operis_dashboard.application.dto;

import java.util.UUID;

public record SectorComplianceResponse(
        UUID sectorId,
        String sectorName,
        double complianceIndex
) {
}
