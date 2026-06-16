package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.employeeepi.AssignEpiRequest;
import com.operis.operis_core.application.employeeepi.EmployeeEpiResponse;
import com.operis.operis_core.application.employeeepi.EmployeeEpiService;
import com.operis.operis_core.application.employeeepi.ReturnEpiRequest;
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
@RequestMapping("/api/employee-epis")
@RequiredArgsConstructor
public class EmployeeEpiController {

    private final EmployeeEpiService employeeEpiService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EmployeeEpiResponse> assign(
            @Valid @RequestBody AssignEpiRequest request,
            HttpServletRequest httpRequest) {
        UUID registeredBy = extractUserId(httpRequest);
        EmployeeEpiResponse response = EmployeeEpiResponse.from(
                employeeEpiService.assign(request.employeeId(), request.epiId(),
                        request.deliveryDate(), request.expirationDate(), request.notes(), registeredBy));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EmployeeEpiResponse> registerReturn(
            @PathVariable UUID id,
            @Valid @RequestBody ReturnEpiRequest request) {
        return ResponseEntity.ok(EmployeeEpiResponse.from(
                employeeEpiService.registerReturn(id, request.returnReason())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeEpiResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeEpiResponse.from(employeeEpiService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeEpiResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeEpiResponse.from(employeeEpiService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<EmployeeEpiResponse>> find(@RequestParam(required = false) UUID employeeId) {
        List<EmployeeEpiResponse> result = (employeeId != null
                ? employeeEpiService.findByEmployee(employeeId)
                : employeeEpiService.findAll())
                .stream().map(EmployeeEpiResponse::from).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeEpiResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeEpiResponse.from(employeeEpiService.findById(id)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
