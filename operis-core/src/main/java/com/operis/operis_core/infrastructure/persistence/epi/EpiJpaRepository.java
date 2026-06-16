package com.operis.operis_core.infrastructure.persistence.epi;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EpiJpaRepository extends JpaRepository<EpiJpaEntity, UUID> {
    List<EpiJpaEntity> findAllByActiveTrue();
}
