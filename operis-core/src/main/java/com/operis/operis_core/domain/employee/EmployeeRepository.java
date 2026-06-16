package com.operis.operis_core.domain.employee;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeRepository {
    Employee save(Employee employee);
    Optional<Employee> findById(UUID id);
    Optional<Employee> findByCpf(Cpf cpf);
    List<Employee> findAllActive();
    boolean existsByCpf(Cpf cpf);
    boolean existsByRegistrationNumber(String registrationNumber);
}
