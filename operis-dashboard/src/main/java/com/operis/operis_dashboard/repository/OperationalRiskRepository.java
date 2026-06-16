package com.operis.operis_dashboard.repository;

import com.operis.operis_dashboard.domain.OperationalRisk;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OperationalRiskRepository extends JpaRepository<OperationalRisk, UUID> {

    Optional<OperationalRisk> findBySectorIdAndReferencePeriod(UUID sectorId, LocalDate referencePeriod);

    List<OperationalRisk> findByReferencePeriod(LocalDate referencePeriod);
}
