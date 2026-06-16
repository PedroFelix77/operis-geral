package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.employee.CreateEmployeeRequest;
import com.operis.operis_core.application.employee.EmployeeResponse;
import com.operis.operis_core.application.employee.EmployeeService;
import com.operis.operis_core.application.employee.UpdateEmployeeRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeResponse> create(
            @Valid @RequestBody CreateEmployeeRequest request,
            HttpServletRequest httpRequest) {
        UUID registeredBy = extractUserId(httpRequest);
        EmployeeResponse response = EmployeeResponse.from(
                employeeService.create(request.sectorId(), request.positionId(), request.userId(),
                        request.name(), request.cpf(), request.registrationNumber(),
                        request.admissionDate(), registeredBy));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateEmployeeRequest request) {
        return ResponseEntity.ok(EmployeeResponse.from(
                employeeService.update(id, request.sectorId(), request.positionId(),
                        request.name(), request.registrationNumber())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<EmployeeResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeResponse.from(employeeService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<EmployeeResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeResponse.from(employeeService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<EmployeeResponse>> findAll() {
        return ResponseEntity.ok(employeeService.findAll().stream().map(EmployeeResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeResponse.from(employeeService.findById(id)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
