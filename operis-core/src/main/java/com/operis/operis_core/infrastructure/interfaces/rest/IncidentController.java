package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.incident.CreateIncidentRequest;
import com.operis.operis_core.application.incident.IncidentResponse;
import com.operis.operis_core.application.incident.IncidentService;
import com.operis.operis_core.application.incident.UpdateIncidentRequest;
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
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
public class IncidentController {

    private final IncidentService incidentService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<IncidentResponse> create(
            @Valid @RequestBody CreateIncidentRequest request,
            HttpServletRequest httpRequest) {
        UUID registeredBy = extractUserId(httpRequest);
        IncidentResponse response = IncidentResponse.from(
                incidentService.create(request.sectorId(), request.title(), request.description(),
                        request.classification(), request.rootCause(), request.correctiveMeasures(),
                        request.occurrenceDate(), request.occurrenceTime(), registeredBy));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<IncidentResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateIncidentRequest request) {
        return ResponseEntity.ok(IncidentResponse.from(
                incidentService.update(id, request.title(), request.description(), request.classification(),
                        request.rootCause(), request.correctiveMeasures(),
                        request.occurrenceDate(), request.occurrenceTime())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<IncidentResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(IncidentResponse.from(incidentService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<IncidentResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(IncidentResponse.from(incidentService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<IncidentResponse>> find(@RequestParam(required = false) UUID sectorId) {
        List<IncidentResponse> result = (sectorId != null
                ? incidentService.findBySector(sectorId)
                : incidentService.findAll())
                .stream().map(IncidentResponse::from).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(IncidentResponse.from(incidentService.findById(id)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
