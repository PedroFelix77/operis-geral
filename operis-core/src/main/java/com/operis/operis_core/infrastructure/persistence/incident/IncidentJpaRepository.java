package com.operis.operis_core.infrastructure.persistence.incident;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IncidentJpaRepository extends JpaRepository<IncidentJpaEntity, UUID> {
    List<IncidentJpaEntity> findAllByActiveTrue();
    List<IncidentJpaEntity> findAllBySector_Id(UUID sectorId);
}
