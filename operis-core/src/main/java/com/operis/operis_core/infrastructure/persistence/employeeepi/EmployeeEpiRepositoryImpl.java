package com.operis.operis_core.infrastructure.persistence.employeeepi;

import com.operis.operis_core.domain.employeeepi.EmployeeEpi;
import com.operis.operis_core.domain.employeeepi.EmployeeEpiRepository;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import com.operis.operis_core.infrastructure.persistence.epi.EpiJpaEntity;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class EmployeeEpiRepositoryImpl implements EmployeeEpiRepository {

    private final EmployeeEpiJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public EmployeeEpi save(EmployeeEpi employeeEpi) {
        return toDomain(jpa.save(toEntity(employeeEpi)));
    }

    @Override
    public Optional<EmployeeEpi> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<EmployeeEpi> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<EmployeeEpi> findByEmployeeId(UUID employeeId) {
        return jpa.findAllByEmployee_Id(employeeId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private EmployeeEpi toDomain(EmployeeEpiJpaEntity e) {
        return new EmployeeEpi(
                e.getId(),
                e.getEmployee().getId(),
                e.getEpi().getId(),
                e.getRegisteredBy(),
                e.getDeliveryDate(),
                e.getExpirationDate(),
                e.getStatus(),
                e.getNotes(),
                e.getReturnedAt(),
                e.getReturnReason(),
                e.isActive(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private EmployeeEpiJpaEntity toEntity(EmployeeEpi d) {
        EmployeeEpiJpaEntity e = new EmployeeEpiJpaEntity();
        e.setId(d.getId());
        e.setEmployee(entityManager.getReference(EmployeeJpaEntity.class, d.getEmployeeId()));
        e.setEpi(entityManager.getReference(EpiJpaEntity.class, d.getEpiId()));
        e.setRegisteredBy(d.getRegisteredBy());
        e.setDeliveryDate(d.getDeliveryDate());
        e.setExpirationDate(d.getExpirationDate());
        e.setStatus(d.getStatus());
        e.setNotes(d.getNotes());
        e.setReturnedAt(d.getReturnedAt());
        e.setReturnReason(d.getReturnReason());
        e.setActive(d.isActive());
        return e;
    }
}
