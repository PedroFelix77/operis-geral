package com.operis.operis_core.application.epirequest;

import com.operis.operis_core.domain.employee.Cpf;
import com.operis.operis_core.domain.employee.Employee;
import com.operis.operis_core.domain.employee.EmployeeRepository;
import com.operis.operis_core.domain.epi.Epi;
import com.operis.operis_core.domain.epi.EpiRepository;
import com.operis.operis_core.domain.epirequest.EpiRequest;
import com.operis.operis_core.domain.epirequest.EpiRequestRepository;
import com.operis.operis_core.domain.epirequest.EpiRequestStatus;
import com.operis.operis_core.domain.events.EpiRequestApproved;
import com.operis.operis_core.domain.events.EpiRequestCreated;
import com.operis.operis_core.domain.events.EpiRequestDelivered;
import com.operis.operis_core.domain.events.EpiRequestRejected;
import com.operis.operis_core.infrastructure.messaging.CoreEventPublisher;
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
public class EpiRequestService {

    private final EpiRequestRepository epiRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final EpiRepository epiRepository;
    private final CoreEventPublisher eventPublisher;

    /** Public, anonymous creation: the employee is resolved by CPF. */
    @Transactional
    public EpiRequest createFromPublic(String cpf, UUID epiId, String reason) {
        Cpf validatedCpf = new Cpf(cpf);
        Employee employee = employeeRepository.findByCpf(validatedCpf)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No employee found for the provided CPF"));
        if (!employee.isActive()) {
            throw new IllegalArgumentException("Employee is not active");
        }
        requireActiveEpi(epiId);

        EpiRequest request = new EpiRequest(employee.getId(), epiId, reason);
        EpiRequest saved = epiRequestRepository.save(request);
        eventPublisher.publish("core.epi-request.created",
                EpiRequestCreated.now(saved.getId(), saved.getEmployeeId(), saved.getEpiId()));
        log.info("EPI request created: {}", saved.getId());
        return saved;
    }

    @Transactional
    public EpiRequest approve(UUID id, UUID handledBy, String responseNote) {
        EpiRequest request = findById(id);
        request.approve(handledBy, responseNote);
        EpiRequest saved = epiRequestRepository.save(request);
        eventPublisher.publish("core.epi-request.approved",
                EpiRequestApproved.now(saved.getId(), saved.getHandledBy()));
        return saved;
    }

    @Transactional
    public EpiRequest reject(UUID id, UUID handledBy, String responseNote) {
        EpiRequest request = findById(id);
        request.reject(handledBy, responseNote);
        EpiRequest saved = epiRequestRepository.save(request);
        eventPublisher.publish("core.epi-request.rejected",
                EpiRequestRejected.now(saved.getId(), saved.getHandledBy()));
        return saved;
    }

    @Transactional
    public EpiRequest deliver(UUID id, UUID handledBy) {
        EpiRequest request = findById(id);
        request.deliver(handledBy);
        EpiRequest saved = epiRequestRepository.save(request);
        eventPublisher.publish("core.epi-request.delivered",
                EpiRequestDelivered.now(saved.getId(), saved.getHandledBy()));
        return saved;
    }

    @Transactional(readOnly = true)
    public List<EpiRequest> findAll(EpiRequestStatus status) {
        return (status != null)
                ? epiRequestRepository.findByStatus(status)
                : epiRequestRepository.findAll();
    }

    @Transactional(readOnly = true)
    public EpiRequest findById(UUID id) {
        return epiRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("EpiRequest not found: " + id));
    }

    private void requireActiveEpi(UUID epiId) {
        Epi epi = epiRepository.findById(epiId)
                .orElseThrow(() -> new EntityNotFoundException("Epi not found: " + epiId));
        if (!epi.isActive()) {
            throw new IllegalArgumentException("Epi is not active: " + epiId);
        }
    }
}
