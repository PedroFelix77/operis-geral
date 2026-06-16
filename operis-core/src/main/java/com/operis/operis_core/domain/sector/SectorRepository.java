package com.operis.operis_core.domain.sector;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SectorRepository {
    Sector save(Sector sector);
    Optional<Sector> findById(UUID id);
    Optional<Sector> findByName(String sectorName);
    List<Sector> findAllActiveSectors();
    boolean existsBySectorName(String sectorName);
}
