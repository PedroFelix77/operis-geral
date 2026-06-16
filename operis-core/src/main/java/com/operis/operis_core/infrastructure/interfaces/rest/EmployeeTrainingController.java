package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.employeetraining.EmployeeTrainingResponse;
import com.operis.operis_core.application.employeetraining.EmployeeTrainingService;
import com.operis.operis_core.application.employeetraining.RegisterEmployeeTrainingRequest;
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
@RequestMapping("/api/employee-trainings")
@RequiredArgsConstructor
public class EmployeeTrainingController {

    private final EmployeeTrainingService employeeTrainingService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EmployeeTrainingResponse> register(
            @Valid @RequestBody RegisterEmployeeTrainingRequest request,
            HttpServletRequest httpRequest) {
        UUID registeredBy = extractUserId(httpRequest);
        EmployeeTrainingResponse response = EmployeeTrainingResponse.from(
                employeeTrainingService.register(request.employeeId(), request.trainingId(),
                        request.completionDate(), request.expirationDate(), request.institution(), registeredBy));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeTrainingResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeTrainingResponse.from(employeeTrainingService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EmployeeTrainingResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeTrainingResponse.from(employeeTrainingService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<EmployeeTrainingResponse>> find(@RequestParam(required = false) UUID employeeId) {
        List<EmployeeTrainingResponse> result = (employeeId != null
                ? employeeTrainingService.findByEmployee(employeeId)
                : employeeTrainingService.findAll())
                .stream().map(EmployeeTrainingResponse::from).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeTrainingResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(EmployeeTrainingResponse.from(employeeTrainingService.findById(id)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
