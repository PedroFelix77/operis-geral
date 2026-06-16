package com.operis.operis_core.infrastructure.persistence.incident;

import com.operis.operis_core.domain.incident.Incident;
import com.operis.operis_core.domain.incident.IncidentRepository;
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
public class IncidentRepositoryImpl implements IncidentRepository {

    private final IncidentJpaRepository jpa;
    private final EntityManager entityManager;

    @Override
    public Incident save(Incident incident) {
        return toDomain(jpa.save(toEntity(incident)));
    }

    @Override
    public Optional<Incident> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<Incident> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public List<Incident> findBySectorId(UUID sectorId) {
        return jpa.findAllBySector_Id(sectorId).stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private Incident toDomain(IncidentJpaEntity e) {
        return new Incident(
                e.getId(),
                e.getSector().getId(),
                e.getRegisteredBy(),
                e.getTitle(),
                e.getDescription(),
                e.getClassification(),
                e.getRootCause(),
                e.getCorrectiveMeasures(),
                e.getOccurrenceDate(),
                e.getOccurrenceTime(),
                e.isActive(),
                e.getCreatedAt(),
                e.getUpdatedAt()
        );
    }

    private IncidentJpaEntity toEntity(Incident d) {
        IncidentJpaEntity e = new IncidentJpaEntity();
        e.setId(d.getId());
        e.setSector(entityManager.getReference(SectorJpaEntity.class, d.getSectorId()));
        e.setRegisteredBy(d.getRegisteredBy());
        e.setTitle(d.getTitle());
        e.setDescription(d.getDescription());
        e.setClassification(d.getClassification());
        e.setRootCause(d.getRootCause());
        e.setCorrectiveMeasures(d.getCorrectiveMeasures());
        e.setOccurrenceDate(d.getOccurrenceDate());
        e.setOccurrenceTime(d.getOccurrenceTime());
        e.setActive(d.isActive());
        return e;
    }
}
