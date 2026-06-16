package com.operis.operis_core.infrastructure.persistence.positions;

import com.operis.operis_core.domain.positions.Position;
import com.operis.operis_core.domain.positions.PositionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class PositionRepositoryImpl implements PositionRepository {

    private final PositionJpaRepository jpa;

    @Override
    public Position save(Position position) {
        return toDomain(jpa.save(toEntity(position)));
    }

    @Override
    public Optional<Position> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Position> findByPositionName(String positionName) {
        return jpa.findByPositionName(positionName).map(this::toDomain);
    }

    @Override
    public List<Position> findAllActive() {
        return jpa.findAllByActiveTrue().stream()
                .map(this::toDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean existsByPositionName(String positionName) {
        return jpa.existsByPositionName(positionName);
    }

    private Position toDomain(PositionJpaEntity e) {
        return new Position(
                e.getId(), e.getPositionName(), e.getDescription(),
                e.getRiskLevel(), e.isActive(), e.getCreatedAt(), e.getUpdatedAt()
        );
    }

    private PositionJpaEntity toEntity(Position p) {
        PositionJpaEntity e = new PositionJpaEntity();
        e.setId(p.getId());
        e.setPositionName(p.getPositionName());
        e.setDescription(p.getDescription());
        e.setRiskLevel(p.getRiskLevel());
        e.setActive(p.isActive());
        return e;
    }
}
