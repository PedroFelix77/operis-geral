package com.operis.operis_core.infrastructure.persistence.sector;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SectorJpaRepository extends JpaRepository<SectorJpaEntity, UUID> {
    Optional<SectorJpaEntity> findBySectorName(String sectorName);
    List<SectorJpaEntity> findAllByActiveTrue();
    boolean existsBySectorName(String sectorName);
}
