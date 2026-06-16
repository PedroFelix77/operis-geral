package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_core.application.positions.CreatePositionRequest;
import com.operis.operis_core.application.positions.PositionResponse;
import com.operis.operis_core.application.positions.PositionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/positions")
@RequiredArgsConstructor
public class PositionController {

    private final PositionService positionService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<PositionResponse> create(@Valid @RequestBody CreatePositionRequest request) {
        PositionResponse response = PositionResponse.from(
                positionService.create(request.positionName(), request.description(), request.riskLevel()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<PositionResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreatePositionRequest request) {
        return ResponseEntity.ok(PositionResponse.from(
                positionService.update(id, request.positionName(), request.description(), request.riskLevel())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<PositionResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(PositionResponse.from(positionService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<PositionResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(PositionResponse.from(positionService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<PositionResponse>> findAll() {
        return ResponseEntity.ok(positionService.findAll().stream().map(PositionResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PositionResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(PositionResponse.from(positionService.findById(id)));
    }
}
