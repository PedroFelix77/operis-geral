package com.operis.operis_core.infrastructure.persistence.sector;

import com.operis.operis_core.domain.sector.Sector;
import com.operis.operis_core.domain.sector.SectorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class SectorRepositoryImpl implements SectorRepository {
    private final SectorJpaRepository sectorJpaRepository;

    @Override
    public Sector save(Sector sector) {
        return toDomain(sectorJpaRepository.save(toEntity(sector)));
    }

    @Override
    public Optional<Sector> findById(UUID id) {
        return sectorJpaRepository.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Sector> findByName(String sectorName) {
        return sectorJpaRepository.findBySectorName(sectorName).map(this::toDomain);
    }

    @Override
    public List<Sector> findAllActiveSectors() {
        return sectorJpaRepository.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existsBySectorName(String sectorName) {
        return sectorJpaRepository.existsBySectorName(sectorName);
    }

    private Sector toDomain(SectorJpaEntity e) {
        return new Sector(
                e.getId(), e.getSectorName(), e.getDescription(),
                e.isActive(), e.getCreatedBy(),
                e.getCreatedAt(), e.getUpdatedAt()
        );
    }

    private SectorJpaEntity toEntity(Sector s) {
        SectorJpaEntity e = new SectorJpaEntity();
        e.setId(s.getId());
        e.setSectorName(s.getSectorName());
        e.setDescription(s.getDescription());
        e.setActive(s.isActive());
        e.setCreatedBy(s.getCreatedBy());
        return e;
    }
}
