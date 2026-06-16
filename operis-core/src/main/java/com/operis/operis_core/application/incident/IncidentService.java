package com.operis.operis_core.application.incident;

import com.operis.operis_core.domain.events.IncidentReported;
import com.operis.operis_core.domain.incident.Incident;
import com.operis.operis_core.domain.incident.IncidentClassification;
import com.operis.operis_core.domain.incident.IncidentRepository;
import com.operis.operis_core.domain.sector.Sector;
import com.operis.operis_core.domain.sector.SectorRepository;
import com.operis.operis_core.infrastructure.messaging.CoreEventPublisher;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final SectorRepository sectorRepository;
    private final CoreEventPublisher eventPublisher;

    @Transactional
    public Incident create(UUID sectorId, String title, String description,
                           IncidentClassification classification, String rootCause, String correctiveMeasures,
                           LocalDate occurrenceDate, LocalTime occurrenceTime, UUID registeredBy) {
        requireActiveSector(sectorId);

        Incident incident = new Incident(sectorId, registeredBy, title, description, classification,
                rootCause, correctiveMeasures, occurrenceDate, occurrenceTime);
        Incident saved = incidentRepository.save(incident);
        eventPublisher.publish("core.incident.reported",
                IncidentReported.now(saved.getId(), saved.getSectorId(),
                        saved.getClassification(), saved.getOccurrenceDate()));
        log.info("Incident reported in sector {}: {}", sectorId, saved.getId());
        return saved;
    }

    @Transactional
    public Incident update(UUID id, String title, String description, IncidentClassification classification,
                           String rootCause, String correctiveMeasures,
                           LocalDate occurrenceDate, LocalTime occurrenceTime) {
        Incident incident = findById(id);
        incident.update(title, description, classification, rootCause, correctiveMeasures,
                occurrenceDate, occurrenceTime);
        return incidentRepository.save(incident);
    }

    @Transactional
    public Incident deactivate(UUID id) {
        Incident incident = findById(id);
        incident.deactivate();
        return incidentRepository.save(incident);
    }

    @Transactional
    public Incident reactivate(UUID id) {
        Incident incident = findById(id);
        incident.reactivate();
        return incidentRepository.save(incident);
    }

    @Transactional(readOnly = true)
    public List<Incident> findAll() {
        return incidentRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public List<Incident> findBySector(UUID sectorId) {
        return incidentRepository.findBySectorId(sectorId);
    }

    @Transactional(readOnly = true)
    public Incident findById(UUID id) {
        return incidentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Incident not found: " + id));
    }

    private void requireActiveSector(UUID sectorId) {
        Sector sector = sectorRepository.findById(sectorId)
                .orElseThrow(() -> new EntityNotFoundException("Sector not found: " + sectorId));
        if (!sector.isActive()) {
            throw new IllegalArgumentException("Sector is not active: " + sectorId);
        }
    }
}
