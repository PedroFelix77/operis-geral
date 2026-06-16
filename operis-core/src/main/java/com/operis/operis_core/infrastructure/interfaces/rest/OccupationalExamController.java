package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.occupationalexam.OccupationalExamResponse;
import com.operis.operis_core.application.occupationalexam.OccupationalExamService;
import com.operis.operis_core.application.occupationalexam.RegisterOccupationalExamRequest;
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
@RequestMapping("/api/occupational-exams")
@RequiredArgsConstructor
public class OccupationalExamController {

    private final OccupationalExamService occupationalExamService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<OccupationalExamResponse> register(
            @Valid @RequestBody RegisterOccupationalExamRequest request,
            HttpServletRequest httpRequest) {
        UUID registeredBy = extractUserId(httpRequest);
        OccupationalExamResponse response = OccupationalExamResponse.from(
                occupationalExamService.register(request.employeeId(), request.type(),
                        request.completionDate(), request.expirationDate(), request.result(),
                        request.doctorName(), request.doctorCrm(), request.observations(), registeredBy));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<OccupationalExamResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody RegisterOccupationalExamRequest request) {
        return ResponseEntity.ok(OccupationalExamResponse.from(
                occupationalExamService.update(id, request.type(), request.completionDate(),
                        request.expirationDate(), request.result(), request.doctorName(),
                        request.doctorCrm(), request.observations())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<OccupationalExamResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(OccupationalExamResponse.from(occupationalExamService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<OccupationalExamResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(OccupationalExamResponse.from(occupationalExamService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<OccupationalExamResponse>> find(@RequestParam(required = false) UUID employeeId) {
        List<OccupationalExamResponse> result = (employeeId != null
                ? occupationalExamService.findByEmployee(employeeId)
                : occupationalExamService.findAll())
                .stream().map(OccupationalExamResponse::from).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<OccupationalExamResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(OccupationalExamResponse.from(occupationalExamService.findById(id)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
