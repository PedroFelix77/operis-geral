# Health Check (Actuator) e Circuit Breaker (Resilience4j)

> Documentação técnica das estratégias de resiliência e observabilidade implementadas no projeto Operis.

---

## 1. Spring Boot Actuator — Health Check

### O que é?

O **Spring Boot Actuator** expõe endpoints HTTP que permitem monitorar e gerenciar os serviços em tempo de execução. O endpoint mais importante para infraestrutura é o `/actuator/health`, que agrega o estado de todos os componentes críticos de cada serviço.

### Endpoints disponíveis em todos os serviços

| Endpoint | Autenticação | Descrição |
|---|---|---|
| `GET /actuator/health` | Pública | Status geral (`UP` / `DOWN`) |
| `GET /actuator/health/liveness` | Pública | **Liveness probe** — o processo está vivo? |
| `GET /actuator/health/readiness` | Pública | **Readiness probe** — o serviço aceita tráfego? |
| `GET /actuator/metrics` | Requer JWT | Métricas JVM, HTTP, Kafka, etc. |
| `GET /actuator/info` | Pública | Nome, versão e descrição do serviço |

> **Nota:** `show-details: when-authorized` garante que usuários não autenticados só vejam `{ "status": "UP" }`.
> Usuários autenticados recebem latência do banco, ping do MongoDB, estado do Kafka, etc.

### Health Groups: Liveness vs Readiness

```
GET /actuator/health/liveness   →  { "status": "UP" }
GET /actuator/health/readiness  →  { "status": "UP", "components": { "db": { ... } } }
```

| Conceito | Significado | Ação quando DOWN |
|---|---|---|
| **Liveness** | O processo está funcionando (sem deadlock, sem OOM) | Reiniciar o container |
| **Readiness** | O serviço está pronto para receber requisições | Remover do load balancer |

#### Readiness indicators por serviço

| Serviço | Porta | Indicadores no Readiness |
|---|---|---|
| `operis-iam` | 8081 | `db` (PostgreSQL) |
| `operis-core` | 8082 | `db` (PostgreSQL) |
| `operis-audit` | 8083 | `mongo` (MongoDB) |
| `operis-dashboard` | 8084 | `db` (PostgreSQL) |

> **Por que o Kafka não está no readiness?**
> Os consumers do Kafka são iniciados via `KafkaListenerBootstrapper` com tentativas de reconexão em background.
> Não faz sentido bloquear o readiness por causa do Kafka — o serviço pode funcionar parcialmente mesmo sem ele.

### Exemplo de resposta completa (autenticado)

```json
// GET http://localhost:8082/actuator/health
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP",
      "details": {
        "database": "PostgreSQL",
        "validationQuery": "isValid()"
      }
    },
    "diskSpace": {
      "status": "UP",
      "details": {
        "total": 499963174912,
        "free": 320123456789,
        "threshold": 10485760
      }
    },
    "livenessState": { "status": "UP" },
    "readinessState": { "status": "UP" }
  },
  "groups": ["liveness", "readiness"]
}
```

### Uso com Docker Compose / Kubernetes

```yaml
# docker-compose.yml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8082/actuator/health/readiness"]
  interval: 30s
  timeout: 5s
  retries: 3
  start_period: 40s
```

```yaml
# Kubernetes deployment
livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8082
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8082
  initialDelaySeconds: 20
  periodSeconds: 10
```

---

## 2. Circuit Breaker com Resilience4j

### O que é e por que usar?

Em uma arquitetura de microserviços, se o `operis-core` ficar lento ou indisponível, todas as chamadas do `operis-dashboard` para ele vão acumular e consumir threads, causando **falha em cascata** — o dashboard trava junto com o core.

O **Circuit Breaker** (disjuntor) evita isso monitorando a taxa de falhas e **bloqueando chamadas proativamente** quando o serviço alvo está com problemas, retornando imediatamente um fallback (lista vazia) em vez de aguardar o timeout.

### Onde foi implementado?

Apenas no **`operis-dashboard`**, pois é o único serviço que faz chamadas HTTP síncronas para outro (`operis-core` via `CoreApiClient`).

Os outros serviços comunicam-se via Kafka (assíncrono e já tolerante a falhas por natureza).

### Os três estados do Circuit Breaker

```
            ┌─────────────────────────────────────────────────────────────┐
            │                                                             │
            ▼                    ≥ 50% falhas                            │
         CLOSED ──────────────────────────────────────────▶ OPEN         │
       (normal)        em 10 chamadas (mín. 5)           (bloqueado)     │
            ▲                                                │            │
            │                                          30s espera        │
            │                                                │            │
            │       3 calls OK                              ▼            │
            └──────────────────────────── HALF-OPEN ────────┘            │
                                        (testando)    3 calls FAIL ──────┘
```

| Estado | O que acontece | Latência observada |
|---|---|---|
| **CLOSED** | Chamadas passam normalmente para o `operis-core` | Normal |
| **OPEN** | `CallNotPermittedException` imediato — **zero** chamadas HTTP | ~0ms (fallback) |
| **HALF-OPEN** | 3 chamadas de teste passam para avaliar recuperação | Normal |

### Parâmetros configurados

```yaml
# operis-dashboard/src/main/resources/application.yaml
resilience4j:
  circuitbreaker:
    instances:
      core-api:
        sliding-window-type: COUNT_BASED
        sliding-window-size: 10          # avalia as últimas 10 chamadas
        minimum-number-of-calls: 5       # não abre antes de 5 chamadas
        failure-rate-threshold: 50       # abre se ≥ 50% falharem
        wait-duration-in-open-state: 30s # fica OPEN por 30s
        permitted-number-of-calls-in-half-open-state: 3
        automatic-transition-from-open-to-half-open-enabled: true
        slow-call-duration-threshold: 3s # chamada > 3s = lenta
        slow-call-rate-threshold: 80     # abre se ≥ 80% forem lentas
```

### Implementação no `CoreApiClient`

```java
// CoreApiClient.java — padrão programático com CircuitBreakerRegistry
@Component
public class CoreApiClient {

    private final CircuitBreaker circuitBreaker;

    public CoreApiClient(CoreClientProperties properties, CircuitBreakerRegistry registry) {
        this.circuitBreaker = registry.circuitBreaker("core-api"); // usa config do YAML
    }

    public List<CoreEmployeeDto> fetchActiveEmployees() {
        return callProtected("/api/employees", new ParameterizedTypeReference<>() {});
    }

    private <T> List<T> callProtected(String path, ParameterizedTypeReference<List<T>> type) {
        try {
            // executa via CB — lança CallNotPermittedException se OPEN
            return circuitBreaker.executeSupplier(() -> fetchFromCore(path, type));
        } catch (CallNotPermittedException e) {
            log.warn("[CB ABERTO] operis-core indisponível — retornando vazio para: {}", path);
            return Collections.emptyList();     // fallback: dado vazio
        } catch (Exception e) {
            log.error("Falha ao consultar operis-core [{}]: {}", path, e.getMessage());
            return Collections.emptyList();
        }
    }
}
```

> **Escolha de design:** usamos a abordagem **programática** (`CircuitBreakerRegistry`) em vez de `@CircuitBreaker` por AOP.
> Motivo: todas as chamadas seguem o mesmo padrão `callProtected()`, centralizando o fallback em um único lugar.
> Com AOP, cada método público precisaria de um fallback individual — mais boilerplate sem ganho.

### Logs de transição de estado

```
[CB core-api] Transição de estado: CLOSED → OPEN
[CB core-api] Transição de estado: OPEN → HALF_OPEN
[CB core-api] Transição de estado: HALF_OPEN → CLOSED
```

### Monitoramento em runtime

```bash
# Estado do circuit breaker (sem autenticação no /health, com auth nos outros)
GET http://localhost:8084/actuator/health
GET http://localhost:8084/actuator/circuitbreakers

# Resposta exemplo quando o CB está OPEN:
{
  "circuitBreakers": {
    "core-api": {
      "state": "OPEN",
      "failureRate": "60.0%",
      "slowCallRate": "0.0%",
      "numberOfBufferedCalls": 10,
      "numberOfFailedCalls": 6
    }
  }
}
```

---

## 3. Relação entre Actuator e Circuit Breaker

O Resilience4j se integra automaticamente ao Actuator quando ambos estão no classpath.
O `operis-dashboard` tem o health indicator de circuit breaker habilitado:

```yaml
management:
  health:
    circuitbreakers:
      enabled: true
```

> **Atenção:** O circuit breaker **não está no grupo `readiness`** intencionalmente.
> Um CB `OPEN` significa que o `operis-core` está fora — mas o `operis-dashboard` ainda pode servir dados cacheados do banco local.
> Colocar o CB no readiness removeria o dashboard do load balancer, causando indisponibilidade desnecessária.

---

## 4. Checklist de verificação

Após subir todos os serviços, verifique:

```bash
# IAM (8081)
curl http://localhost:8081/actuator/health/readiness

# Core (8082)
curl http://localhost:8082/actuator/health/readiness

# Audit (8083)
curl http://localhost:8083/actuator/health/readiness

# Dashboard (8084)
curl http://localhost:8084/actuator/health/readiness
curl http://localhost:8084/actuator/circuitbreakers
```

Todos devem retornar `{ "status": "UP" }` quando os bancos de dados estiverem disponíveis.
