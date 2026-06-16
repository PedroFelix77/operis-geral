package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_core.application.epi.CreateEpiRequest;
import com.operis.operis_core.application.epi.EpiResponse;
import com.operis.operis_core.application.epi.EpiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/epis")
@RequiredArgsConstructor
public class EpiController {

    private final EpiService epiService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EpiResponse> create(@Valid @RequestBody CreateEpiRequest request) {
        EpiResponse response = EpiResponse.from(
                epiService.create(request.name(), request.description(), request.caNumber()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<EpiResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateEpiRequest request) {
        return ResponseEntity.ok(EpiResponse.from(
                epiService.update(id, request.name(), request.description(), request.caNumber())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<EpiResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EpiResponse.from(epiService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<EpiResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(EpiResponse.from(epiService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<EpiResponse>> findAll() {
        return ResponseEntity.ok(epiService.findAll().stream().map(EpiResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EpiResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(EpiResponse.from(epiService.findById(id)));
    }
}
