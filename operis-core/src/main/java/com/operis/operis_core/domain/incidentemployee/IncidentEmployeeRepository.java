package com.operis.operis_core.domain.incidentemployee;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncidentEmployeeRepository {
    IncidentEmployee save(IncidentEmployee incidentEmployee);
    Optional<IncidentEmployee> findById(UUID id);
    List<IncidentEmployee> findByIncidentId(UUID incidentId);
    boolean existsByIncidentIdAndEmployeeId(UUID incidentId, UUID employeeId);
}
