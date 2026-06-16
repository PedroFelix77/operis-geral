package com.operis.operis_core.application.employeetraining;

import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.employeetraining.EmployeeTraining;
import com.operis.operis_core.domain.employeetraining.EmployeeTrainingRepository;
import com.operis.operis_core.domain.events.TrainingCompletedByEmployee;
import com.operis.operis_core.domain.training.Training;
import com.operis.operis_core.domain.training.TrainingRepository;
import com.operis.operis_core.infrastructure.messaging.CoreEventPublisher;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmployeeTrainingService {

    private final EmployeeTrainingRepository employeeTrainingRepository;
    private final EmployeeRepository employeeRepository;
    private final TrainingRepository trainingRepository;
    private final CoreEventPublisher eventPublisher;

    @Transactional
    public EmployeeTraining register(UUID employeeId, UUID trainingId, LocalDate completionDate,
                                     LocalDate expirationDate, String institution, UUID registeredBy) {
        requireActiveEmployee(employeeId);
        requireActiveTraining(trainingId);

        EmployeeTraining record = new EmployeeTraining(employeeId, trainingId, registeredBy,
                completionDate, expirationDate, institution);
        EmployeeTraining saved = employeeTrainingRepository.save(record);
        eventPublisher.publish("core.employee-training.completed",
                TrainingCompletedByEmployee.now(saved.getId(), saved.getEmployeeId(),
                        saved.getTrainingId(), saved.getExpirationDate()));
        log.info("Training {} completed by employee {}: {}", trainingId, employeeId, saved.getId());
        return saved;
    }

    @Transactional
    public EmployeeTraining deactivate(UUID id) {
        EmployeeTraining record = findById(id);
        record.deactivate();
        return employeeTrainingRepository.save(record);
    }

    @Transactional
    public EmployeeTraining reactivate(UUID id) {
        EmployeeTraining record = findById(id);
        record.reactivate();
        return employeeTrainingRepository.save(record);
    }

    @Transactional(readOnly = true)
    public List<EmployeeTraining> findAll() {
        return employeeTrainingRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public List<EmployeeTraining> findByEmployee(UUID employeeId) {
        return employeeTrainingRepository.findByEmployeeId(employeeId);
    }

    @Transactional(readOnly = true)
    public EmployeeTraining findById(UUID id) {
        return employeeTrainingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("EmployeeTraining not found: " + id));
    }

    private void requireActiveEmployee(UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found: " + employeeId));
        if (!employee.isActive()) {
            throw new IllegalArgumentException("Employee is not active: " + employeeId);
        }
    }

    private void requireActiveTraining(UUID trainingId) {
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new EntityNotFoundException("Training not found: " + trainingId));
        if (!training.isActive()) {
            throw new IllegalArgumentException("Training is not active: " + trainingId);
        }
    }
}
