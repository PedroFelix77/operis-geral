package com.operis.operis_core.infrastructure.persistence.employeetraining;

import com.operis.operis_core.domain.employeetraining.EmployeeTraining;
import com.operis.operis_core.domain.employeetraining.EmployeeTrainingRepository;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import com.operis.operis_core.infrastructure.persistence.training.TrainingJpaEntity;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class EmployeeTrainingRepositoryImpl implements EmployeeTrainingRepository {

    private final EmployeeTrainingJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public EmployeeTraining save(EmployeeTraining employeeTraining) {
        return toDomain(jpa.save(toEntity(employeeTraining)));
    }

    @Override
    public Optional<EmployeeTraining> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<EmployeeTraining> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<EmployeeTraining> findByEmployeeId(UUID employeeId) {
        return jpa.findAllByEmployee_Id(employeeId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private EmployeeTraining toDomain(EmployeeTrainingJpaEntity e) {
        return new EmployeeTraining(
                e.getId(),
                e.getEmployee().getId(),
                e.getTraining().getId(),
                e.getRegisteredBy(),
                e.getCompletionDate(),
                e.getExpirationDate(),
                e.getInstitution(),
                e.getStatus(),
                e.isActive(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private EmployeeTrainingJpaEntity toEntity(EmployeeTraining d) {
        EmployeeTrainingJpaEntity e = new EmployeeTrainingJpaEntity();
        e.setId(d.getId());
        e.setEmployee(entityManager.getReference(EmployeeJpaEntity.class, d.getEmployeeId()));
        e.setTraining(entityManager.getReference(TrainingJpaEntity.class, d.getTrainingId()));
        e.setRegisteredBy(d.getRegisteredBy());
        e.setCompletionDate(d.getCompletionDate());
        e.setExpirationDate(d.getExpirationDate());
        e.setInstitution(d.getInstitution());
        e.setStatus(d.getStatus());
        e.setActive(d.isActive());
        return e;
    }
}
