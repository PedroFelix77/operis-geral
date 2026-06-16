package com.operis.operis_core.application.employee;

import com.operis.operis_core.domain.employee.Cpf;
import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.events.EmployeeCreated;
import com.operis.operis_core.domain.positions.Position;
import com.operis.operis_core.domain.positions.PositionRepository;
import com.operis.operis_core.domain.sector.Sector;
import com.operis.operis_core.domain.sector.SectorRepository;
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
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final SectorRepository sectorRepository;
    private final PositionRepository positionRepository;
    private final CoreEventPublisher eventPublisher;

    @Transactional
    public Employee create(UUID sectorId, UUID positionId, UUID userId, String name,
                           String cpf, String registrationNumber, LocalDate admissionDate,
                           UUID registeredBy) {
        Cpf validatedCpf = new Cpf(cpf);

        if (employeeRepository.existsByCpf(validatedCpf)) {
            throw new IllegalArgumentException("An employee already exists with CPF " + validatedCpf.formatted());
        }
        if (registrationNumber != null && !registrationNumber.isBlank()
                && employeeRepository.existsByRegistrationNumber(registrationNumber.trim())) {
            throw new IllegalArgumentException("An employee already exists with registration number " + registrationNumber);
        }
        requireActiveSector(sectorId);
        requireActivePosition(positionId);

        Employee employee = new Employee(sectorId, positionId, userId, registeredBy,
                name, validatedCpf, registrationNumber, admissionDate);
        Employee saved = employeeRepository.save(employee);
        eventPublisher.publish("core.employee.created",
                EmployeeCreated.now(saved.getId(), saved.getSectorId(), saved.getPositionId()));
        log.info("Employee created: {}", saved.getId());
        return saved;
    }

    @Transactional
    public Employee update(UUID id, UUID sectorId, UUID positionId, String name, String registrationNumber) {
        Employee employee = findById(id);
        requireActiveSector(sectorId);
        requireActivePosition(positionId);
        employee.update(name, registrationNumber, sectorId, positionId);
        Employee saved = employeeRepository.save(employee);
        log.info("Employee updated: {}", saved.getId());
        return saved;
    }

    @Transactional
    public Employee deactivate(UUID id) {
        Employee employee = findById(id);
        employee.deactivate();
        return employeeRepository.save(employee);
    }

    @Transactional
    public Employee reactivate(UUID id) {
        Employee employee = findById(id);
        employee.reactivate();
        return employeeRepository.save(employee);
    }

    @Transactional(readOnly = true)
    public List<Employee> findAll() {
        return employeeRepository.findAllActive();
    }

    @Transactional(readOnly = true)
    public Employee findById(UUID id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found: " + id));
    }

    private void requireActiveSector(UUID sectorId) {
        Sector sector = sectorRepository.findById(sectorId)
                .orElseThrow(() -> new EntityNotFoundException("Sector not found: " + sectorId));
        if (!sector.isActive()) {
            throw new IllegalArgumentException("Sector is not active: " + sectorId);
        }
    }

    private void requireActivePosition(UUID positionId) {
        Position position = positionRepository.findById(positionId)
                .orElseThrow(() -> new EntityNotFoundException("Position not found: " + positionId));
        if (!position.isActive()) {
            throw new IllegalArgumentException("Position is not active: " + positionId);
        }
    }
}
