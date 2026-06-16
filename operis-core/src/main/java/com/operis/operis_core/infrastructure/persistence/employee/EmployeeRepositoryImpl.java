package com.operis.operis_core.infrastructure.persistence.employee;

import com.operis.operis_core.domain.employee.Cpf;
import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.infrastructure.persistence.positions.PositionJpaEntity;
import com.operis.operis_core.infrastructure.persistence.sector.SectorJpaEntity;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class EmployeeRepositoryImpl implements EmployeeRepository {

    private final EmployeeJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public Employee save(Employee employee) {
        return toDomain(jpa.save(toEntity(employee)));
    }

    @Override
    public Optional<Employee> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Employee> findByCpf(Cpf cpf) {
        return jpa.findByCpf(cpf.formatted()).map(this::toDomain);
    }

    @Override
    public List<Employee> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existsByCpf(Cpf cpf) {
        return jpa.existsByCpf(cpf.formatted());
    }

    @Override
    public boolean existsByRegistrationNumber(String registrationNumber) {
        return jpa.existsByRegistrationNumber(registrationNumber);
    }

    private Employee toDomain(EmployeeJpaEntity e) {
        return new Employee(
                e.getId(),
                e.getSector().getId(),
                e.getPosition().getId(),
                e.getUserId(),
                e.getRegisteredBy(),
                e.getName(),
                new Cpf(e.getCpf()),
                e.getRegistrationNumber(),
                e.getAdmissionDate(),
                e.isActive(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private EmployeeJpaEntity toEntity(Employee employee) {
        EmployeeJpaEntity e = new EmployeeJpaEntity();
        e.setId(employee.getId());
        e.setSector(entityManager.getReference(SectorJpaEntity.class, employee.getSectorId()));
        e.setPosition(entityManager.getReference(PositionJpaEntity.class, employee.getPositionId()));
        e.setUserId(employee.getUserId());
        e.setRegisteredBy(employee.getRegisteredBy());
        e.setName(employee.getName());
        e.setCpf(employee.getCpf().formatted());
        e.setRegistrationNumber(employee.getRegistrationNumber());
        e.setAdmissionDate(employee.getAdmissionDate());
        e.setActive(employee.isActive());
        return e;
    }
}
