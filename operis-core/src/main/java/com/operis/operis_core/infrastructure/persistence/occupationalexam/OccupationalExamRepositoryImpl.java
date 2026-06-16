package com.operis.operis_core.infrastructure.persistence.occupationalexam;

import com.operis.operis_core.domain.occupationalexam.OccupationalExam;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamRepository;
import com.operis.operis_core.infrastructure.persistence.employee.EmployeeJpaEntity;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class OccupationalExamRepositoryImpl implements OccupationalExamRepository {

    private final OccupationalExamJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public OccupationalExam save(OccupationalExam occupationalExam) {
        return toDomain(jpa.save(toEntity(occupationalExam)));
    }

    @Override
    public Optional<OccupationalExam> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<OccupationalExam> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<OccupationalExam> findByEmployeeId(UUID employeeId) {
        return jpa.findAllByEmployee_Id(employeeId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private OccupationalExam toDomain(OccupationalExamJpaEntity e) {
        return new OccupationalExam(
                e.getId(),
                e.getEmployee().getId(),
                e.getRegisteredBy(),
                e.getType(),
                e.getCompletionDate(),
                e.getExpirationDate(),
                e.getResult(),
                e.getDoctorName(),
                e.getDoctorCrm(),
                e.getObservations(),
                e.isActive(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private OccupationalExamJpaEntity toEntity(OccupationalExam d) {
        OccupationalExamJpaEntity e = new OccupationalExamJpaEntity();
        e.setId(d.getId());
        e.setEmployee(entityManager.getReference(EmployeeJpaEntity.class, d.getEmployeeId()));
        e.setRegisteredBy(d.getRegisteredBy());
        e.setType(d.getType());
        e.setCompletionDate(d.getCompletionDate());
        e.setExpirationDate(d.getExpirationDate());
        e.setResult(d.getResult());
        e.setDoctorName(d.getDoctorName());
        e.setDoctorCrm(d.getDoctorCrm());
        e.setObservations(d.getObservations());
        e.setActive(d.isActive());
        return e;
    }
}
