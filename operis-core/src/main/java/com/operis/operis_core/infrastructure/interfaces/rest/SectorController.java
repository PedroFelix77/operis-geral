package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.sector.CreateSectorRequest;
import com.operis.operis_core.application.sector.CreateSectorResponse;
import com.operis.operis_core.application.sector.SectorService;
import com.operis.operis_core.domain.sector.Sector;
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
@RequestMapping("/api/sectors")
@RequiredArgsConstructor
public class SectorController {
    private final SectorService sectorService;
    private final JwtUtil jwtUtil;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<CreateSectorResponse> create(
            @Valid @RequestBody CreateSectorRequest request,
            HttpServletRequest httpRequest
            ){
        UUID createdBy = extractUserId(httpRequest);
        Sector sector = sectorService.create(request.sectorName(),
                request.description(), createdBy);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(sector));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER')")
    public ResponseEntity<CreateSectorResponse> update(
            @PathVariable UUID id,
            @Valid @RequestBody CreateSectorRequest request
    ){
        return ResponseEntity.ok(toResponse(
                sectorService.update(id, request.sectorName(), request.description())
        ));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<CreateSectorResponse> deactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(toResponse(sectorService.deactivate(id)));
    }

    @PatchMapping("/{id}/reactivate")
    @PreAuthorize("hasRole('ADMINISTRATOR')")
    public ResponseEntity<CreateSectorResponse> reactivate(@PathVariable UUID id) {
        return ResponseEntity.ok(toResponse(sectorService.reactivate(id)));
    }

    @GetMapping
    public ResponseEntity<List<CreateSectorResponse>> findAll() {
        return ResponseEntity.ok(
                sectorService.findAll().stream().map(this::toResponse).toList()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<CreateSectorResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(toResponse(sectorService.findById(id)));
    }

    private CreateSectorResponse toResponse(Sector s) {
        return new CreateSectorResponse(s.getId(), s.getSectorName(), s.getDescription(),
                s.isActive(), s.getCreatedAt());
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
