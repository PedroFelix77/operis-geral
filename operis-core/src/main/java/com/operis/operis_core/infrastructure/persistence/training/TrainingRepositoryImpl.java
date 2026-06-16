package com.operis.operis_core.infrastructure.persistence.training;

import com.operis.operis_core.domain.training.Training;
import com.operis.operis_core.domain.training.TrainingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class TrainingRepositoryImpl implements TrainingRepository {

    private final TrainingJpaRepository jpa;

    @Override
    public Training save(Training training) {
        return toDomain(jpa.save(toEntity(training)));
    }

    @Override
    public Optional<Training> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<Training> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private Training toDomain(TrainingJpaEntity e) {
        return new Training(
                e.getId(), e.getName(), e.getDescription(), e.getWorkload(),
                e.getValidityDays(), e.isMandatory(), e.isActive(),
                e.getCreatedAt(), e.getUpdatedAt()
        );
    }

    private TrainingJpaEntity toEntity(Training t) {
        TrainingJpaEntity e = new TrainingJpaEntity();
        e.setId(t.getId());
        e.setName(t.getName());
        e.setDescription(t.getDescription());
        e.setWorkload(t.getWorkload());
        e.setValidityDays(t.getValidityDays());
        e.setMandatory(t.isMandatory());
        e.setActive(t.isActive());
        return e;
    }
}
