package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_core.application.training.CreateTrainingRequest;
import com.operis.operis_core.application.training.TrainingResponse;
import com.operis.operis_core.application.training.TrainingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/trainings")
@RequiredArgsConstructor
public class TrainingController {

    private final TrainingService trainingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<TrainingResponse> create(@Valid @RequestBody CreateTrainingRequest request) {
        TrainingResponse response = TrainingResponse.from(
                trainingService.create(request.name(), request.description(),
                        request.workload(), request.validityDays(), request.mandatory()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<TrainingResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateTrainingRequest request) {
        return ResponseEntity.ok(TrainingResponse.from(
                trainingService.update(id, request.name(), request.description(),
                        request.workload(), request.validityDays(), request.mandatory())));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<TrainingResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(TrainingResponse.from(trainingService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<TrainingResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(TrainingResponse.from(trainingService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<TrainingResponse>> findAll() {
        return ResponseEntity.ok(trainingService.findAll().stream().map(TrainingResponse::from).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrainingResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(TrainingResponse.from(trainingService.findById(id)));
    }
}
