package com.operis.operis_core.domain.training;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TrainingRepository {
    Training save(Training training);
    Optional<Training> findById(UUID id);
    List<Training> findAllActive();
}
