package com.operis.operis_core.infrastructure.persistence.occupationalexam;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface OccupationalExamJpaRepository extends JpaRepository<OccupationalExamJpaEntity, UUID> {
    List<OccupationalExamJpaEntity> findAllByActiveTrue();
    List<OccupationalExamJpaEntity> findAllByEmployee_Id(UUID employeeId);
}
