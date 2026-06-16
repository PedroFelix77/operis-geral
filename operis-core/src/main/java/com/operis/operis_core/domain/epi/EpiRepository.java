package com.operis.operis_core.domain.epi;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EpiRepository {
    Epi save(Epi epi);
    Optional<Epi> findById(UUID id);
    List<Epi> findAllActive();
}
