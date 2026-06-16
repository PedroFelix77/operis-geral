package com.operis.operis_core.domain.employeeepi;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeEpiRepository {
    EmployeeEpi save(EmployeeEpi employeeEpi);
    Optional<EmployeeEpi> findById(UUID id);
    List<EmployeeEpi> findAllActive();
    List<EmployeeEpi> findByEmployeeId(UUID employeeId);
}
