package com.operis.operis_dashboard.infrastructure.client;

import com.operis.operis_dashboard.infrastructure.client.dto.*;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Cliente HTTP para o operis-core protegido por Circuit Breaker (Resilience4j).
 *
 * Estados do CB:
 *  CLOSED    → chamadas normais passam; falhas são contadas.
 *  OPEN      → chamadas bloqueadas imediatamente; retorna lista vazia (fallback).
 *  HALF-OPEN → N chamadas de teste passam; se bem-sucedidas, fecha o circuito.
 */
@Slf4j
@Component
public class CoreApiClient {

    private static final String CB_NAME = "core-api";

    private final RestClient restClient;
    private final CoreClientProperties properties;
    private final CircuitBreaker circuitBreaker;

    public CoreApiClient(CoreClientProperties properties, CircuitBreakerRegistry registry) {
        this.properties = properties;
        this.restClient = RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .build();
        // O registry busca a instância "core-api" configurada no application.yaml
        this.circuitBreaker = registry.circuitBreaker(CB_NAME);

        circuitBreaker.getEventPublisher()
                .onStateTransition(e -> log.warn(
                        "[CB core-api] Transição de estado: {} → {}",
                        e.getStateTransition().getFromState(),
                        e.getStateTransition().getToState()));
    }

    public boolean isConfigured() {
        return properties.getServiceToken() != null && !properties.getServiceToken().isBlank();
    }

    public List<CoreEmployeeDto> fetchActiveEmployees() {
        return callProtected("/api/employees", new ParameterizedTypeReference<>() {});
    }

    public List<CoreSectorDto> fetchSectors() {
        return callProtected("/api/sectors", new ParameterizedTypeReference<>() {});
    }

    public List<CoreEmployeeEpiDto> fetchEmployeeEpis(UUID employeeId) {
        return callProtected("/api/employee-epis?employeeId=" + employeeId,
                new ParameterizedTypeReference<>() {});
    }

    public List<CoreEmployeeTrainingDto> fetchEmployeeTrainings(UUID employeeId) {
        return callProtected("/api/employee-trainings?employeeId=" + employeeId,
                new ParameterizedTypeReference<>() {});
    }

    public List<CoreOccupationalExamDto> fetchOccupationalExams(UUID employeeId) {
        return callProtected("/api/occupational-exams?employeeId=" + employeeId,
                new ParameterizedTypeReference<>() {});
    }

    public List<CoreIncidentDto> fetchIncidents(UUID sectorId) {
        String path = sectorId != null
                ? "/api/incidents?sectorId=" + sectorId
                : "/api/incidents";
        return callProtected(path, new ParameterizedTypeReference<>() {});
    }

    // ─── Infraestrutura interna ────────────────────────────────────────────────

    /**
     * Executa a chamada via CircuitBreaker.
     * - Se OPEN  → lança CallNotPermittedException → retorna lista vazia.
     * - Se CLOSED/HALF-OPEN → executa; exceções incrementam o contador de falhas.
     */
    private <T> List<T> callProtected(String path, ParameterizedTypeReference<List<T>> type) {
        if (!isConfigured()) {
            log.warn("CORE_SERVICE_TOKEN não configurado — ignorando chamada para: {}", path);
            return Collections.emptyList();
        }

        try {
            return circuitBreaker.executeSupplier(() -> fetchFromCore(path, type));

        } catch (CallNotPermittedException e) {
            log.warn("[CB ABERTO] operis-core indisponível — retornando vazio para: {}", path);
            return Collections.emptyList();

        } catch (Exception e) {
            log.error("Falha ao consultar operis-core [{}]: {}", path, e.getMessage());
            return Collections.emptyList();
        }
    }

    /** Executa a requisição HTTP de fato; exceções propagam para o CB contabilizar. */
    private <T> List<T> fetchFromCore(String path, ParameterizedTypeReference<List<T>> type) {
        List<T> result = restClient.get()
                .uri(path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getServiceToken())
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .body(type);
        return result != null ? result : Collections.emptyList();
    }
}
