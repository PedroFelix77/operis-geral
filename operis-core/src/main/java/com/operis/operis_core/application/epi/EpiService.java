package com.operis.operis_core.application.epi;

import com.operis.operis_core.domain.epi.Epi;
import com.operis.operis_core.domain.epi.EpiRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class EpiService {

    private final EpiRepository epiRepository;

    @Transactional
    public Epi create(String name, String description, String caNumber) {
        Epi epi = new Epi(name, description, caNumber);
        Epi saved = epiRepository.save(epi);
        log.info("Epi created: {}", saved.getId());
        return saved;
    }

    @Transactional
    public Epi update(UUID id, String name, String description, String caNumber) {
        Epi epi = findById(id);
        epi.update(name, description, caNumber);
        return epiRepository.save(epi);
    }

    @Transactional
    public Epi deactivate(UUID id) {
        Epi epi = findById(id);
        epi.deactivate();
        return epiRepository.save(epi);
    }

    @Transactional
    public Epi reactivate(UUID id) {
        Epi epi = findById(id);
        epi.reactivate();
        return epiRepository.save(epi);
    }

    @Transactional(readOnly = true)
    public List<Epi> findAll() {
        return epiRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public Epi findById(UUID id) {
        return epiRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Epi not found: " + id));
    }
}
