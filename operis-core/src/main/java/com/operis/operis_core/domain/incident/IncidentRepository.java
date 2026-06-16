package com.operis.operis_core.domain.incident;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncidentRepository {
    Incident save(Incident incident);
    Optional<Incident> findById(UUID id);
    List<Incident> findAllActive();
    List<Incident> findBySectorId(UUID sectorId);
}
