package com.operis.operis_core.infrastructure.persistence.incidentemployee;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface IncidentEmployeeJpaRepository extends JpaRepository<IncidentEmployeeJpaEntity, UUID> {
    List<IncidentEmployeeJpaEntity> findAllByIncident_Id(UUID incidentId);
    boolean existsByIncident_IdAndEmployee_Id(UUID incidentId, UUID employeeId);
}
