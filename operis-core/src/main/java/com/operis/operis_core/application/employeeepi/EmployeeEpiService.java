package com.operis.operis_core.application.employeeepi;

import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.employeeepi.EmployeeEpi;
import com.operis.operis_core.domain.employeeepi.EmployeeEpiRepository;
import com.operis.operis_core.domain.employeeepi.EpiReturnReason;
import com.operis.operis_core.domain.events.EpiAssignedToEmployee;
import com.operis.operis_core.domain.events.EpiReturned;
import com.operis.operis_core.domain.epi.Epi;
import com.operis.operis_core.domain.epi.EpiRepository;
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
public class EmployeeEpiService {

    private final EmployeeEpiRepository employeeEpiRepository;
    private final EmployeeRepository employeeRepository;
    private final EpiRepository epiRepository;
    private final CoreEventPublisher eventPublisher;

    @Transactional
    public EmployeeEpi assign(UUID employeeId, UUID epiId, LocalDate deliveryDate,
                              LocalDate expirationDate, String notes, UUID registeredBy) {
        requireActiveEmployee(employeeId);
        requireActiveEpi(epiId);

        EmployeeEpi assignment = new EmployeeEpi(employeeId, epiId, registeredBy,
                deliveryDate, expirationDate, notes);
        EmployeeEpi saved = employeeEpiRepository.save(assignment);
        eventPublisher.publish("core.employee-epi.assigned",
                EpiAssignedToEmployee.now(saved.getId(), saved.getEmployeeId(),
                        saved.getEpiId(), saved.getExpirationDate()));
        log.info("EPI {} assigned to employee {}: {}", epiId, employeeId, saved.getId());
        return saved;
    }

    @Transactional
    public EmployeeEpi registerReturn(UUID id, EpiReturnReason reason) {
        EmployeeEpi assignment = findById(id);
        assignment.registerReturn(reason);
        EmployeeEpi saved = employeeEpiRepository.save(assignment);
        eventPublisher.publish("core.employee-epi.returned",
                EpiReturned.now(saved.getId(), saved.getEmployeeId(), saved.getEpiId(), reason));
        log.info("EPI assignment returned: {} (reason={})", saved.getId(), reason);
        return saved;
    }

    @Transactional
    public EmployeeEpi deactivate(UUID id) {
        EmployeeEpi assignment = findById(id);
        assignment.deactivate();
        return employeeEpiRepository.save(assignment);
    }

    @Transactional
    public EmployeeEpi reactivate(UUID id) {
        EmployeeEpi assignment = findById(id);
        assignment.reactivate();
        return employeeEpiRepository.save(assignment);
    }

    @Transactional(readOnly = true)
    public List<EmployeeEpi> findAll() {
        return employeeEpiRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public List<EmployeeEpi> findByEmployee(UUID employeeId) {
        return employeeEpiRepository.findByEmployeeId(employeeId);
    }

    @Transactional(readOnly = true)
    public EmployeeEpi findById(UUID id) {
        return employeeEpiRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("EmployeeEpi not found: " + id));
    }

    private void requireActiveEmployee(UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found: " + employeeId));
        if (!employee.isActive()) {
            throw new IllegalArgumentException("Employee is not active: " + employeeId);
        }
    }

    private void requireActiveEpi(UUID epiId) {
        Epi epi = epiRepository.findById(epiId)
                .orElseThrow(() -> new EntityNotFoundException("Epi not found: " + epiId));
        if (!epi.isActive()) {
            throw new IllegalArgumentException("Epi is not active: " + epiId);
        }
    }
}
