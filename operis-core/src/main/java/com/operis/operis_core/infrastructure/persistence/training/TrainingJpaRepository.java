package com.operis.operis_core.infrastructure.persistence.training;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TrainingJpaRepository extends JpaRepository<TrainingJpaEntity, UUID> {
    List<TrainingJpaEntity> findAllByActiveTrue();
}
