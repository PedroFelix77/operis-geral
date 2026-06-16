package com.operis.operis_core.infrastructure.persistence.incidentemployee;

import com.operis.operis_core.domain.incidentemployee.IncidentEmployee;
import com.operis.operis_core.domain.incidentemployee.IncidentEmployeeRepository;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import com.operis.operis_core.infrastructure.persistence.incident.IncidentJpaEntity;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class IncidentEmployeeRepositoryImpl implements IncidentEmployeeRepository {

    private final IncidentEmployeeJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public IncidentEmployee save(IncidentEmployee incidentEmployee) {
        return toDomain(jpa.save(toEntity(incidentEmployee)));
    }

    @Override
    public Optional<IncidentEmployee> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<IncidentEmployee> findByIncidentId(UUID incidentId) {
        return jpa.findAllByIncident_Id(incidentId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existsByIncidentIdAndEmployeeId(UUID incidentId, UUID employeeId) {
        return jpa.existsByIncident_IdAndEmployee_Id(incidentId, employeeId);
    }

    private IncidentEmployee toDomain(IncidentEmployeeJpaEntity e) {
        return new IncidentEmployee(
                e.getId(),
                e.getIncident().getId(),
                e.getEmployee().getId(),
                e.getRole(),
                e.isHadInjury(),
                e.getInjuryDescription(),
                e.getAffectedBodyPart(),
                e.isHadLeave(),
                e.getLeaveDays(),
                e.getExpectedReturnDate(),
                e.getObservations(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private IncidentEmployeeJpaEntity toEntity(IncidentEmployee d) {
        IncidentEmployeeJpaEntity e = new IncidentEmployeeJpaEntity();
        e.setId(d.getId());
        e.setIncident(entityManager.getReference(IncidentJpaEntity.class, d.getIncidentId()));
        e.setEmployee(entityManager.getReference(EmployeeJpaEntity.class, d.getEmployeeId()));
        e.setRole(d.getRole());
        e.setHadInjury(d.isHadInjury());
        e.setInjuryDescription(d.getInjuryDescription());
        e.setAffectedBodyPart(d.getAffectedBodyPart());
        e.setHadLeave(d.isHadLeave());
        e.setLeaveDays(d.getLeaveDays());
        e.setExpectedReturnDate(d.getExpectedReturnDate());
        e.setObservations(d.getObservations());
        return e;
    }
}
