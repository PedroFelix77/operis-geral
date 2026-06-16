package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_common.security.JwtUtil;
import com.operis.operis_core.application.epirequest.EpiRequestResponse;
import com.operis.operis_core.application.epirequest.EpiRequestService;
import com.operis.operis_core.application.epirequest.HandleEpiRequestRequest;
import com.operis.operis_core.domain.epirequest.EpiRequestStatus;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/epi-requests")
@RequiredArgsConstructor
public class EpiRequestController {

    private final EpiRequestService epiRequestService;
    private final JwtUtil jwtUtil;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<List<EpiRequestResponse>> findAll(
            @RequestParam(required = false) EpiRequestStatus status) {
        return ResponseEntity.ok(
                epiRequestService.findAll(status).stream().map(EpiRequestResponse::from).toList());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EpiRequestResponse> findById(@PathVariable UUID id) {
        return ResponseEntity.ok(EpiRequestResponse.from(epiRequestService.findById(id)));
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EpiRequestResponse> approve(
            @PathVariable UUID id,
            @RequestBody(required = false) HandleEpiRequestRequest request,
            HttpServletRequest httpRequest) {
        UUID handledBy = extractUserId(httpRequest);
        String note = (request != null) ? request.responseNote() : null;
        return ResponseEntity.ok(EpiRequestResponse.from(
                epiRequestService.approve(id, handledBy, note)));
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EpiRequestResponse> reject(
            @PathVariable UUID id,
            @RequestBody(required = false) HandleEpiRequestRequest request,
            HttpServletRequest httpRequest) {
        UUID handledBy = extractUserId(httpRequest);
        String note = (request != null) ? request.responseNote() : null;
        return ResponseEntity.ok(EpiRequestResponse.from(
                epiRequestService.reject(id, handledBy, note)));
    }

    @PatchMapping("/{id}/deliver")
    @PreAuthorize("hasAnyRole('ADMINISTRATOR', 'MANAGER', 'TECHNICIAN')")
    public ResponseEntity<EpiRequestResponse> deliver(
            @PathVariable UUID id,
            HttpServletRequest httpRequest) {
        UUID handledBy = extractUserId(httpRequest);
        return ResponseEntity.ok(EpiRequestResponse.from(
                epiRequestService.deliver(id, handledBy)));
    }

    private UUID extractUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtUtil.extractUserId(token);
    }
}
