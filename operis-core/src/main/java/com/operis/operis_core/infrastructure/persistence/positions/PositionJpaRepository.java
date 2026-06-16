package com.operis.operis_core.infrastructure.persistence.positions;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PositionJpaRepository extends JpaRepository<PositionJpaEntity, UUID> {
    Optional<PositionJpaEntity> findByPositionName(String positionName);
    List<PositionJpaEntity> findAllByActiveTrue();
    boolean existsByPositionName(String positionName);
}
