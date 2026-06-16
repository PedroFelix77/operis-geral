package com.operis.operis_core.domain.employeetraining;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeTrainingRepository {
    EmployeeTraining save(EmployeeTraining employeeTraining);
    Optional<EmployeeTraining> findById(UUID id);
    List<EmployeeTraining> findAllActive();
    List<EmployeeTraining> findByEmployeeId(UUID employeeId);
}
