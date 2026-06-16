package com.operis.operis_core.infrastructure.persistence.employee;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeJpaRepository extends JpaRepository<EmployeeJpaEntity, UUID> {
    Optional<EmployeeJpaEntity> findByCpf(String cpf);
    List<EmployeeJpaEntity> findAllByActiveTrue();
    boolean existsByCpf(String cpf);
    boolean existsByRegistrationNumber(String registrationNumber);
}
