package com.operis.operis_dashboard.repository;

import com.operis.operis_dashboard.domain.SectorCompliance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SectorComplianceRepository extends JpaRepository<SectorCompliance, UUID> {

    Optional<SectorCompliance> findFirstBySectorIdOrderByCalculatedAtDesc(UUID sectorId);

    @Query("""
            SELECT s FROM SectorCompliance s
            WHERE s.calculatedAt = (
                SELECT MAX(s2.calculatedAt) FROM SectorCompliance s2 WHERE s2.sectorId = s.sectorId
            )
            ORDER BY s.sectorName
            """)
    List<SectorCompliance> findAllLatest();
}
