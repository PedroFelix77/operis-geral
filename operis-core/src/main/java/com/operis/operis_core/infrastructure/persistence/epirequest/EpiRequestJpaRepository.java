package com.operis.operis_core.infrastructure.persistence.epirequest;

import com.operis.operis_core.domain.epirequest.EpiRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EpiRequestJpaRepository extends JpaRepository<EpiRequestJpaEntity, UUID> {
    List<EpiRequestJpaEntity> findAllByStatus(EpiRequestStatus status);
}
