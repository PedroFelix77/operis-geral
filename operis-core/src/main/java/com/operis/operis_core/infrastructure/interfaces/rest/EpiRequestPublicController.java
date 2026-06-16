package com.operis.operis_core.infrastructure.interfaces.rest;

import com.operis.operis_core.application.epi.EpiResponse;
import com.operis.operis_core.application.epi.EpiService;
import com.operis.operis_core.application.epirequest.CreateEpiRequestRequest;
import com.operis.operis_core.application.epirequest.EpiRequestResponse;
import com.operis.operis_core.application.epirequest.EpiRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Public endpoints (no JWT). Mapped under /api/public/** which SecurityConfig
 * permits anonymously. The employee is resolved by the CPF in the payload.
 */
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class EpiRequestPublicController {

    private final EpiRequestService epiRequestService;
    private final EpiService epiService;

    /** Returns the active EPI catalogue so public form can populate the selector. */
    @GetMapping("/epis")
    public ResponseEntity<List<EpiResponse>> listActiveEpis() {
        List<EpiResponse> epis = epiService.findAll().stream()
                .filter(e -> e.isActive())
                .map(EpiResponse::from)
                .toList();
        return ResponseEntity.ok(epis);
    }

    @PostMapping("/epi-requests")
    public ResponseEntity<EpiRequestResponse> create(@Valid @RequestBody CreateEpiRequestRequest request) {
        EpiRequestResponse response = EpiRequestResponse.from(
                epiRequestService.createFromPublic(request.cpf(), request.epiId(), request.reason()));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
