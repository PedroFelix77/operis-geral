package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_core.application.incidentemployee.AddIncidentEmployeeRequest;
import com.operis.operis_core.application.incidentemployee.IncidentEmployeeResponse;
import com.operis.operis_core.application.incidentemployee.IncidentEmployeeService;
import com.operis.operis_core.application.incidentemployee.UpdateIncidentEmployeeRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/incident-employees")
@RequiredArgsConstructor
public class IncidentEmployeeController {

    private final IncidentEmployeeService incidentEmployeeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<IncidentEmployeeResponse> add(@Valid @RequestBody AddIncidentEmployeeRequest request) {
        IncidentEmployeeResponse response = IncidentEmployeeResponse.from(
                incidentEmployeeService.add(request.incidentId(), request.employeeId(), request.role(),
                        request.hadInjury(), request.injuryDescription(), request.affectedBodyPart(),
                        request.hadLeave(), request.leaveDays(), request.expectedReturnDate(), request.observations()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<IncidentEmployeeResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateIncidentEmployeeRequest request) {
        return ResponseEntity.ok(IncidentEmployeeResponse.from(
                incidentEmployeeService.update(id, request.role(), request.hadInjury(), request.injuryDescription(),
                        request.affectedBodyPart(), request.hadLeave(), request.leaveDays(),
                        request.expectedReturnDate(), request.observations())));
    }

    @GetMapping
    public ResponseEntity<List<IncidentEmployeeResponse>> findByIncident(@RequestParam UUID incidentId) {
        return ResponseEntity.ok(incidentEmployeeService.findByIncident(incidentId)
                .stream().map(IncidentEmployeeResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentEmployeeResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(IncidentEmployeeResponse.from(incidentEmployeeService.findById(id)));
    }
}
