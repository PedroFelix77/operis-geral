package com.operis.operis_core.domain.positions;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PositionRepository {
    Position save(Position position);
    Optional<Position> findById(UUID id);
    Optional<Position> findByPositionName(String positionName);
    List<Position> findAllActive();
    boolean existsByPositionName(String positionName);
}
