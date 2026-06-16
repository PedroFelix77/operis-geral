package com.operis.operis_core.application.occupationalexam;

import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.events.OccupationalExamRegistered;
import com.operis.operis_core.domain.occupationalexam.OccupationalExam;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamRepository;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamResult;
import com.operis.operis_core.domain.occupationalexam.OccupationalExamType;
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
public class OccupationalExamService {

    private final OccupationalExamRepository occupationalExamRepository;
    private final EmployeeRepository employeeRepository;
    private final CoreEventPublisher eventPublisher;

    @Transactional
    public OccupationalExam register(UUID employeeId, OccupationalExamType type, LocalDate completionDate,
                                     LocalDate expirationDate, OccupationalExamResult result,
                                     String doctorName, String doctorCrm, String observations, UUID registeredBy) {
        requireActiveEmployee(employeeId);

        OccupationalExam exam = new OccupationalExam(employeeId, registeredBy, type, completionDate,
                expirationDate, result, doctorName, doctorCrm, observations);
        OccupationalExam saved = occupationalExamRepository.save(exam);
        eventPublisher.publish("core.occupational-exam.registered",
                OccupationalExamRegistered.now(saved.getId(), saved.getEmployeeId(),
                        saved.getType(), saved.getResult(), saved.getExpirationDate()));
        log.info("Occupational exam registered for employee {}: {}", employeeId, saved.getId());
        return saved;
    }

    @Transactional
    public OccupationalExam update(UUID id, OccupationalExamType type, LocalDate completionDate,
                                   LocalDate expirationDate, OccupationalExamResult result,
                                   String doctorName, String doctorCrm, String observations) {
        OccupationalExam exam = findById(id);
        exam.update(type, completionDate, expirationDate, result, doctorName, doctorCrm, observations);
        return occupationalExamRepository.save(exam);
    }

    @Transactional
    public OccupationalExam deactivate(UUID id) {
        OccupationalExam exam = findById(id);
        exam.deactivate();
        return occupationalExamRepository.save(exam);
    }

    @Transactional
    public OccupationalExam reactivate(UUID id) {
        OccupationalExam exam = findById(id);
        exam.reactivate();
        return occupationalExamRepository.save(exam);
    }

    @Transactional(readOnly = true)
    public List<OccupationalExam> findAll() {
        return occupationalExamRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public List<OccupationalExam> findByEmployee(UUID employeeId) {
        return occupationalExamRepository.findByEmployeeId(employeeId);
    }

    @Transactional(readOnly = true)
    public OccupationalExam findById(UUID id) {
        return occupationalExamRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("OccupationalExam not found: " + id));
    }

    private void requireActiveEmployee(UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found: " + employeeId));
        if (!employee.isActive()) {
            throw new IllegalArgumentException("Employee is not active: " + employeeId);
        }
    }
}
