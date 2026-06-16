package com.operis.operis_core.domain.epirequest;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EpiRequestRepository {
    EpiRequest save(EpiRequest epiRequest);
    Optional<EpiRequest> findById(UUID id);
    List<EpiRequest> findAll();
    List<EpiRequest> findByStatus(EpiRequestStatus status);
}
