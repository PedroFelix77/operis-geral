package com.operis.operis_core.application.incidentemployee;

import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.incident.Incident;
import com.operis.operis_core.domain.incident.IncidentRepository;
import com.operis.operis_core.domain.incidentemployee.IncidentEmployee;
import com.operis.operis_core.domain.incidentemployee.IncidentEmployeeRepository;
import com.operis.operis_core.domain.incidentemployee.IncidentRole;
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
public class IncidentEmployeeService {

    private final IncidentEmployeeRepository incidentEmployeeRepository;
    private final IncidentRepository incidentRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public IncidentEmployee add(UUID incidentId, UUID employeeId, IncidentRole role, boolean hadInjury,
                                String injuryDescription, String affectedBodyPart, boolean hadLeave,
                                Integer leaveDays, LocalDate expectedReturnDate, String observations) {
        requireActiveIncident(incidentId);
        requireEmployeeExists(employeeId);
        if (incidentEmployeeRepository.existsByIncidentIdAndEmployeeId(incidentId, employeeId)) {
            throw new IllegalArgumentException("Employee is already linked to this incident");
        }

        IncidentEmployee record = new IncidentEmployee(incidentId, employeeId, role, hadInjury,
                injuryDescription, affectedBodyPart, hadLeave, leaveDays, expectedReturnDate, observations);
        IncidentEmployee saved = incidentEmployeeRepository.save(record);
        log.info("Employee {} linked to incident {}: {}", employeeId, incidentId, saved.getId());
        return saved;
    }

    @Transactional
    public IncidentEmployee update(UUID id, IncidentRole role, boolean hadInjury, String injuryDescription,
                                   String affectedBodyPart, boolean hadLeave, Integer leaveDays,
                                   LocalDate expectedReturnDate, String observations) {
        IncidentEmployee record = findById(id);
        record.update(role, hadInjury, injuryDescription, affectedBodyPart, hadLeave, leaveDays,
                expectedReturnDate, observations);
        return incidentEmployeeRepository.save(record);
    }

    @Transactional(readOnly = true)
    public List<IncidentEmployee> findByIncident(UUID incidentId) {
        return incidentEmployeeRepository.findByIncidentId(incidentId);
    }

    @Transactional(readOnly = true)
    public IncidentEmployee findById(UUID id) {
        return incidentEmployeeRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("IncidentEmployee not found: " + id));
    }

    private void requireActiveIncident(UUID incidentId) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new EntityNotFoundException("Incident not found: " + incidentId));
        if (!incident.isActive()) {
            throw new IllegalArgumentException("Incident is not active: " + incidentId);
        }
    }

    private void requireEmployeeExists(UUID employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new EntityNotFoundException("Employee not found: " + employeeId));
        if (!employee.isActive()) {
            throw new IllegalArgumentException("Employee is not active: " + employeeId);
        }
    }
}
