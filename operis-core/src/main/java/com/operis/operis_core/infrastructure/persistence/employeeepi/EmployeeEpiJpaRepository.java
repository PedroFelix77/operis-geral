package com.operis.operis_core.infrastructure.persistence.employeeepi;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface EmployeeEpiJpaRepository extends JpaRepository<EmployeeEpiJpaEntity, UUID> {
    List<EmployeeEpiJpaEntity> findAllByActiveTrue();
    List<EmployeeEpiJpaEntity> findAllByEmployee_Id(UUID employeeId);
}
