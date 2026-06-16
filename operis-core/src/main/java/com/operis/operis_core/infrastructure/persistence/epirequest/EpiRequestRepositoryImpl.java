package com.operis.operis_core.infrastructure.persistence.epirequest;

import com.operis.operis_core.domain.epirequest.EpiRequest;
import com.operis.operis_core.domain.epirequest.EpiRequestRepository;
import com.operis.operis_core.domain.epirequest.EpiRequestStatus;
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
public class EpiRequestRepositoryImpl implements EpiRequestRepository {

    private final EpiRequestJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public EpiRequest save(EpiRequest epiRequest) {
        return toDomain(jpa.save(toEntity(epiRequest)));
    }

    @Override
    public Optional<EpiRequest> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<EpiRequest> findAll() {
        return jpa.findAll().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<EpiRequest> findByStatus(EpiRequestStatus status) {
        return jpa.findAllByStatus(status).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private EpiRequest toDomain(EpiRequestJpaEntity e) {
        return new EpiRequest(
                e.getId(),
                e.getEmployee().getId(),
                e.getEpi().getId(),
                e.getReason(),
                e.getStatus(),
                e.getResponseNote(),
                e.getHandledBy(),
                e.getHandledAt(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private EpiRequestJpaEntity toEntity(EpiRequest d) {
        EpiRequestJpaEntity e = new EpiRequestJpaEntity();
        e.setId(d.getId());
        e.setEmployee(entityManager.getReference(EmployeeJpaEntity.class, d.getEmployeeId()));
        e.setEpi(entityManager.getReference(EpiJpaEntity.class, d.getEpiId()));
        e.setReason(d.getReason());
        e.setStatus(d.getStatus());
        e.setResponseNote(d.getResponseNote());
        e.setHandledBy(d.getHandledBy());
        e.setHandledAt(d.getHandledAt());
        return e;
    }
}
