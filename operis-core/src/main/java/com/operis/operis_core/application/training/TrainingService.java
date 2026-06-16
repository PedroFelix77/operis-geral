package com.operis.operis_core.application.training;

import com.operis.operis_core.domain.training.Training;
import com.operis.operis_core.domain.training.TrainingRepository;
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
public class TrainingService {

    private final TrainingRepository trainingRepository;

    @Transactional
    public Training create(String name, String description, Integer workload,
                           int validityDays, boolean mandatory) {
        Training training = new Training(name, description, workload, validityDays, mandatory);
        Training saved = trainingRepository.save(training);
        log.info("Training created: {}", saved.getId());
        return saved;
    }

    @Transactional
    public Training update(UUID id, String name, String description, Integer workload,
                           int validityDays, boolean mandatory) {
        Training training = findById(id);
        training.update(name, description, workload, validityDays, mandatory);
        return trainingRepository.save(training);
    }

    @Transactional
    public Training deactivate(UUID id) {
        Training training = findById(id);
        training.deactivate();
        return trainingRepository.save(training);
    }

    @Transactional
    public Training reactivate(UUID id) {
        Training training = findById(id);
        training.reactivate();
        return trainingRepository.save(training);
    }

    @Transactional(readOnly = true)
    public List<Training> findAll() {
        return trainingRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public Training findById(UUID id) {
        return trainingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Training not found: " + id));
    }
}
