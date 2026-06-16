package com.operis.operis_core.infrastructure.persistence.employeetraining;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EmployeeTrainingJpaRepository extends JpaRepository<EmployeeTrainingJpaEntity, UUID> {
    List<EmployeeTrainingJpaEntity> findAllByActiveTrue();
    List<EmployeeTrainingJpaEntity> findAllByEmployee_Id(UUID employeeId);
}
