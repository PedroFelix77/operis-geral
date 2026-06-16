package com.operis.operis_core.infrastructure.persistence.epi;

import com.operis.operis_core.domain.epi.Epi;
import com.operis.operis_core.domain.epi.EpiRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class EpiRepositoryImpl implements EpiRepository {

    private final EpiJpaRepository jpa;

    @Override
    public Epi save(Epi epi) {
        return toDomain(jpa.save(toEntity(epi)));
    }

    @Override
    public Optional<Epi> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<Epi> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    private Epi toDomain(EpiJpaEntity e) {
        return new Epi(
                e.getId(), e.getName(), e.getDescription(), e.getCaNumber(),
                e.isActive(), e.getCreatedAt(), e.getUpdatedAt()
        );
    }

    private EpiJpaEntity toEntity(Epi epi) {
        EpiJpaEntity e = new EpiJpaEntity();
        e.setId(epi.getId());
        e.setName(epi.getName());
        e.setDescription(epi.getDescription());
        e.setCaNumber(epi.getCaNumber());
        e.setActive(epi.isActive());
        return e;
    }
}
