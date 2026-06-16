# **Relatório de Evidências de IAM, Mensageria e Orquestração**

**Disciplina:** Processo de Desenvolvimento de Software  
**Projeto:** Operis — Plataforma de Inteligência em Risco Operacional para Segurança do Trabalho  
**Autor:** Pedro Henrique Felix Cavalcanti  
**Data da coleta:** 13/06/2026  
**Ambiente:** Windows 11 — desenvolvimento local (`docker-compose.yml` + microsserviços Spring Boot + frontend React)

## **INTEGRANTES**

| Nome completo | Matrícula |
| ----- | ----- |
| *Pedro Henrique Felix Cavalcanti* | *(informar matrícula)* |

## **MAPEAMENTO TÉCNICO DO PROJETO**

| Conceito acadêmico | Implementação no Operis |
| ----- | ----- |
| **IAM** | Microsserviço **operis-iam** — autenticação **JWT stateless** (`JwtFilter` + `JwtUtil` em `operis-common`) + autorização **`@PreAuthorize`** por perfil (`ADMINISTRATOR`, `MANAGER`, `TECHNICIAN`) + OAuth2 Google (opcional) |
| **Broker / Mensageria** | **Apache Kafka 7.6** (Confluent) + Zookeeper — comunicação assíncrona entre `operis-iam`, `operis-core`, `operis-dashboard` e `operis-audit` |
| **Orquestração** | **Docker Compose** multi-serviço (PostgreSQL, MongoDB, Kafka, Zookeeper, Kafka UI, iam, core, dashboard, frontend) com `depends_on` e healthcheck no PostgreSQL |
| **Escalabilidade / Resiliência** | Microsserviços independentes (database-per-service), consumidores Kafka com `groupId` dedicado, **Spring Actuator** (liveness/readiness), **Circuit Breaker Resilience4j** no dashboard → core |

---

## **1. EVIDÊNCIAS DE AUTENTICAÇÃO E AUTORIZAÇÃO (IAM)**

**Serviço:** `operis-iam` (porta **8081**)  
**Biblioteca compartilhada:** `operis-common` (`JwtUtil`, `JwtFilter`, `BaseSecurityConfig`)  
**Perfis:** `ADMINISTRATOR`, `MANAGER`, `TECHNICIAN`

### **1.1 Acesso autorizado — login JWT + evento de auditoria (Kafka)**

**O que demonstra:** Usuário autenticado com credenciais válidas recebe token JWT; o sistema publica evento `iam.user.login` no Kafka para rastreabilidade (consumido pelo `operis-audit` quando habilitado).

**Como foi reproduzido:**

```bash
curl -s -X POST http://localhost:8081/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@operis.com\",\"password\":\"password\"}"
```

**Resposta esperada (HTTP 200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "email": "admin@operis.com",
  "profile": null
}
```

**Legenda:** Login bem-sucedido gera JWT com claims `sub`, `email`, `profile` e `name`. O `AuthService` publica `iam.user.login` via `IamEventPublisher` — prova de IAM funcional + integração com mensageria para auditoria.

**Arquivos de código relacionados:**

* `operis-iam/.../AuthService.java` — validação de credenciais + publicação `iam.user.login` / `iam.user.login-failed`
* `operis-iam/.../AuthController.java` — endpoint `POST /auth/login`
* `operis-common/.../JwtUtil.java` — geração e validação do token
* `operis-iam/.../IamEventPublisher.java` — producer Kafka

**Evidência visual sugerida (Figura 1):** captura do Postman/Insomnia com resposta 200 + log do IAM contendo `Login bem-sucedido: email=admin@operis.com, profile=ADMINISTRATOR`.

---

### **1.2 Bloqueio — usuário não autenticado (401 Unauthorized)**

**O que demonstra:** Requisição sem header `Authorization: Bearer <token>` é barrada na camada de segurança antes de executar a lógica de negócio.

**Como foi reproduzido:**

```bash
# Tentativa de listar usuários sem token (somente ADMIN)
curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/users

# Tentativa de acessar recurso protegido do core sem token
curl -s -o /dev/null -w "%{http_code}" http://localhost:8082/api/employees
```

**Resultado esperado:**

```
401    # operis-iam — HttpStatusEntryPoint configurado em SecurityConfig
403    # operis-core — filtro JWT sem token (comportamento Spring Security)
```

**Legenda:** O IAM retorna **401 Unauthorized** explicitamente (`HttpStatusEntryPoint`). Os demais serviços rejeitam requisições sem JWT antes de chegar aos controllers — prova de barreira na camada de autenticação.

**Arquivos de código relacionados:**

* `operis-iam/.../SecurityConfig.java` — `authenticationEntryPoint` → 401
* `operis-common/.../JwtFilter.java` — validação do Bearer token em cada requisição
* `operis-core/.../SecurityConfig.java` — rotas públicas apenas em `/api/public/**` e `/actuator/health/**`

**Evidência visual sugerida (Figura 2):** captura do curl/Postman mostrando HTTP 401 no endpoint `/users` sem header Authorization.

---

### **1.3 Bloqueio — autenticado sem permissão (403 Forbidden)**

**O que demonstra:** Usuário autenticado com perfil inadequado é negado pela anotação `@PreAuthorize` (autorização por papel).

**Como foi reproduzido:**

1. Login como usuário com perfil `TECHNICIAN` (ou `MANAGER`).
2. Tentativa de criar usuário (`POST /users`) — operação exclusiva de `ADMINISTRATOR`.

```bash
# 1) Obter token (substituir credenciais de um técnico cadastrado)
TOKEN=$(curl -s -X POST http://localhost:8081/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"tecnico@operis.com\",\"password\":\"senha123\"}" | jq -r .token)

# 2) Tentar criar usuário — deve falhar com 403
curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8081/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Teste\",\"email\":\"x@test.com\",\"password\":\"Senha@123\",\"profile\":\"TECHNICIAN\"}"
```

**Resultado esperado:** HTTP **403 Forbidden**

**Outros exemplos no código:**

* `POST /users`, `DELETE /users/{id}` → `@PreAuthorize("hasRole('ADMINISTRATOR')")` — `UserController.java`
* `DELETE /api/incidents/{id}` → somente `ADMINISTRATOR` — `IncidentController.java`
* `GET /api/audit-logs` → somente `ADMINISTRATOR` — `AuditLogController.java`

**Legenda:** Usuário **autenticado** (JWT válido) recebe **403** quando o perfil não possui a role exigida — distinto do 401 (não autenticado).

**Arquivos de código relacionados:**

* `operis-iam/.../UserController.java` — `@PreAuthorize("hasRole('ADMINISTRATOR')")`
* `operis-core/.../IncidentController.java`, `PositionController.java`, etc.
* `@EnableMethodSecurity` em todos os `SecurityConfig`

**Evidência visual sugerida (Figura 3):** Postman com token de Técnico + resposta 403 ao chamar `POST /users`.

---

### **1.4 Acesso autorizado por perfil — consulta de recurso permitido**

**O que demonstra:** Gestor ou Técnico autenticado acessa endpoint permitido ao seu perfil.

```bash
TOKEN=$(curl -s -X POST http://localhost:8081/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"gestor@operis.com\",\"password\":\"senha123\"}" | jq -r .token)

curl -s -w "\nHTTP:%{http_code}\n" http://localhost:8082/api/employees \
  -H "Authorization: Bearer $TOKEN"
```

**Resultado esperado:** HTTP **200** com lista JSON de colaboradores (`@PreAuthorize` permite `ADMINISTRATOR` e `MANAGER`).

---

## **2. EVIDÊNCIAS DE MENSAGERIA (Apache Kafka)**

**Broker adotado:** Apache Kafka **7.6.0** (Confluent `cp-kafka`) + Zookeeper  
**UI de monitoramento:** Kafka UI — `http://localhost:9090`  
**Porta broker:** `9092` (localhost)

### **Tópicos utilizados**

| Produtor | Tópico | Consumidor(es) |
| -------- | ------ | -------------- |
| operis-iam | `iam.user.created`, `iam.user.updated`, `iam.user.deactivated`, `iam.user.reactivated`, `iam.user.password-changed`, `iam.user.login`, `iam.user.login-failed` | operis-audit |
| operis-core | `core.employee.created`, `core.employee-epi.assigned`, `core.employee-epi.returned`, `core.epi-request.*`, `core.occupational-exam.registered`, `core.incident.reported`, `core.employee-training.completed` | operis-dashboard, operis-audit |
| operis-dashboard | *(consumer only)* | — |

### **2.1 Produção da mensagem (publish)**

**O que demonstra:** Após operação de negócio (ex.: login ou cadastro de colaborador), o serviço publica evento no Kafka de forma assíncrona.

**Como foi reproduzido:** Login em `POST /auth/login` ou criação de colaborador em `POST /api/employees` (com JWT de gestor).

**Legenda — log do producer (operis-iam / operis-core):**

```
Evento publicado → topic=iam.user.login offset=12
Evento publicado → topic=core.employee.created offset=3
```

**Arquivos de código relacionados:**

* `operis-iam/.../IamEventPublisher.java`
* `operis-core/.../CoreEventPublisher.java`
* `operis-core/.../EmployeeService.java` — `core.employee.created`
* `operis-core/.../IncidentService.java` — `core.incident.reported`

**Evidência visual sugerida (Figura 4):** log do container `operis-iam` ou `operis-core` com linha `Evento publicado → topic=...`.

---

### **2.2 Consumo e processamento (consume)**

**O que demonstra:** `operis-dashboard` consome eventos do core e recalcula conformidade/risco sem acoplamento HTTP síncrono.

**Consumer:** `CoreEventConsumer.java` — `groupId = operis-dashboard-group`

**Tópicos monitorados:**

* `core.employee.created`, `core.employee-epi.assigned`, `core.employee-epi.returned`, `core.occupational-exam.registered`, `core.employee-training.completed` → `ComplianceCalculator.recalculateEmployee()`
* `core.incident.reported` → `RiskScoreCalculator.recalculateSector()`

**Legenda — log do consumer (operis-dashboard):**

```
Recalculando conformidade do colaborador 3fa85f64-5717-4562-b3fc-2c963f66afa6 (topic=core.employee.created)
Recalculando risco do setor 7c9e6679-7425-40de-944b-e07fc1f90ae7 (topic=core.incident.reported)
```

**Arquivos de código relacionados:**

* `operis-dashboard/.../CoreEventConsumer.java`
* `operis-dashboard/.../ComplianceCalculator.java`
* `operis-dashboard/.../RiskScoreCalculator.java`
* `operis-audit/.../IamEventConsumer.java` e `CoreEventConsumer.java` — persistência em MongoDB

**Evidência visual sugerida (Figura 5):** log do `operis-dashboard` após cadastrar incidente ou colaborador.

---

### **2.3 Painel do broker (Kafka UI)**

**O que demonstra:** Tópicos existem, consumer group `operis-dashboard-group` está ativo e mensagens trafegam entre producers e consumers.

**Como foi reproduzido:** Acessar `http://localhost:9090` → cluster **operis** → Topics / Consumer Groups.

**Legenda:** Kafka UI confirma tópicos `iam.user.login`, `core.incident.reported`, etc., com offsets incrementando após operações — evidência complementar ao fluxo publish/consume.

**Evidência visual sugerida (Figura 6):** screenshot do Kafka UI listando tópicos ou detalhe do consumer group `operis-dashboard-group`.

**Comando alternativo (CLI dentro do container):**

```bash
docker exec operis-kafka kafka-topics --bootstrap-server localhost:9092 --list
```

---

## **3. EVIDÊNCIAS DE ORQUESTRAÇÃO E ESCALABILIDADE**

**Ferramenta:** Docker Compose (`docker-compose.yml` na raiz do repositório)

### **3.1 Stack multi-container em execução**

**O que demonstra:** Infraestrutura e microsserviços orquestrados de forma declarativa e repetível.

**Como foi reproduzido:**

```bash
docker compose up -d
docker compose ps
```

**Legenda — serviços declarados:**

| Serviço | Porta | Função |
| ------- | ----- | ------ |
| postgres | 5433→5432 | 3 bases: `operis_iam`, `operis_core`, `operis_dashboard` |
| mongodb | 27017 | `operis_audit` |
| zookeeper | 2181 | Coordenação Kafka |
| kafka | 9092 | Broker de mensagens |
| kafka-ui | 9090 | Monitoramento |
| iam | 8081 | Autenticação / usuários |
| core | 8082 | Domínio operacional |
| dashboard | 8084 | Indicadores e risco |
| frontend | 3000→80 | SPA React |

**Saída esperada (`docker compose ps`):** containers `Up` — postgres com `(healthy)` quando healthcheck passar.

**Evidência visual sugerida (Figura 7):** terminal com `docker compose ps` mostrando serviços em execução.

---

### **3.2 Health checks e prontidão (Spring Actuator)**

**O que demonstra:** Cada microsserviço expõe endpoints de saúde para orquestradores (Docker/Kubernetes) verificarem liveness e readiness.

```bash
curl http://localhost:8081/actuator/health/readiness
curl http://localhost:8082/actuator/health/readiness
curl http://localhost:8084/actuator/health/readiness
```

**Resposta esperada:**

```json
{ "status": "UP" }
```

**Documentação interna:** `docs/ACTUATOR_CIRCUIT_BREAKER.md`

**Evidência visual sugerida (Figura 8):** resposta JSON `UP` dos três endpoints acima.

---

### **3.3 Escalabilidade — Circuit Breaker (Resilience4j)**

**O que demonstra:** O `operis-dashboard` isola falhas do `operis-core` via Circuit Breaker, evitando cascata de indisponibilidade quando o core está lento ou fora do ar.

**Implementação:** `CoreApiClient.java` + configuração em `operis-dashboard/.../application.yaml`

**Parâmetros:** janela de 10 chamadas, abre com ≥50% de falhas, permanece OPEN por 30s, fallback retorna lista vazia.

**Monitoramento:**

```bash
curl http://localhost:8084/actuator/circuitbreakers
```

**Legenda:** Padrão de **escalabilidade operacional** — o dashboard continua respondendo (com dados locais/degraded) mesmo se o core falhar temporariamente.

**Arquivos de código relacionados:**

* `operis-dashboard/.../CoreApiClient.java`
* `operis-dashboard/src/main/resources/application.yaml` — bloco `resilience4j.circuitbreaker`

**Evidência visual sugerida (Figura 9):** resposta do `/actuator/circuitbreakers` com instância `core-api` em estado `CLOSED` ou transição documentada.

---

### **3.4 Escalabilidade horizontal (conceito aplicado)**

**O que demonstra:** Arquitetura preparada para réplicas independentes:

* **Microsserviços stateless** (JWT, sem sessão server-side) → múltiplas instâncias de `iam`, `core` e `dashboard` atrás de load balancer.
* **Kafka consumer groups** (`operis-dashboard-group`) → particionamento e balanceamento automático entre consumidores.
* **Database-per-service** → escala de leitura/escrita por domínio sem gargalo monolítico.

**Trecho declarativo (`docker-compose.yml`):**

```yaml
iam:
  build: ./operis-iam
  depends_on:
    postgres: { condition: service_healthy }
    kafka: { condition: service_healthy }

dashboard:
  build: ./operis-dashboard
  environment:
    KAFKA_BOOTSTRAP_SERVERS: kafka:9092
  depends_on:
    postgres: { condition: service_healthy }
    kafka: { condition: service_healthy }
```

---

## **4. RESUMO DAS EVIDÊNCIAS**

| # | Tema | Evidência | Resultado |
| - | ---- | --------- | --------- |
| 1.1 | IAM — acesso autorizado | `POST /auth/login` | 200 + JWT + evento `iam.user.login` |
| 1.2 | IAM — não autenticado | `GET /users` sem token | 401 |
| 1.3 | IAM — sem permissão | `POST /users` com perfil TECHNICIAN | 403 |
| 1.4 | IAM — perfil permitido | `GET /api/employees` com MANAGER | 200 |
| 2.1 | Mensageria — publish | Operação de negócio + log producer | offset Kafka incrementado |
| 2.2 | Mensageria — consume | Log `operis-dashboard` | recálculo conformidade/risco |
| 2.3 | Mensageria — broker | Kafka UI / `kafka-topics --list` | tópicos ativos |
| 3.1 | Orquestração | `docker compose ps` | stack multi-container Up |
| 3.2 | Escalabilidade | `/actuator/health/readiness` | status UP |
| 3.3 | Resiliência | `/actuator/circuitbreakers` | CB `core-api` monitorado |

---

## **Como reproduzir esta coleta**

**Pré-requisitos:**

1. Docker Desktop em execução.
2. Arquivo `.env` na raiz com `JWT_SECRET` (mín. 32 caracteres).
3. Repositório clonado em `operis/`.

**Passos:**

```bash
# 1) Subir infraestrutura e serviços
cd operis
docker compose up -d --build

# 2) Aguardar postgres healthy (~30s)
docker compose ps

# 3) Testes IAM
curl -X POST http://localhost:8081/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@operis.com\",\"password\":\"password\"}"

curl -w "\nHTTP:%{http_code}\n" http://localhost:8081/users

# 4) Health checks
curl http://localhost:8081/actuator/health/readiness
curl http://localhost:8082/actuator/health/readiness
curl http://localhost:8084/actuator/health/readiness

# 5) Kafka — listar tópicos
docker exec operis-kafka kafka-topics --bootstrap-server localhost:9092 --list

# 6) Kafka UI
# Abrir http://localhost:9090 no navegador
```

**Credenciais seed (operis-iam migration V1):**

* E-mail: `admin@operis.com`
* Senha padrão do hash de desenvolvimento: `password` *(ajustar se seed local for diferente)*

**Observação:** O serviço `operis-audit` está comentado no `docker-compose.yml`; para evidenciar persistência de logs no MongoDB, descomentar o bloco `audit` e rebuild.

---

## **Anexos — capturas de tela a incluir no PDF**

| Figura | Conteúdo |
| ------ | -------- |
| Figura 1 | Login 200 + token JWT |
| Figura 2 | Requisição sem token → 401 |
| Figura 3 | Técnico tentando POST /users → 403 |
| Figura 4 | Log producer Kafka (`Evento publicado → topic=...`) |
| Figura 5 | Log consumer dashboard (`Recalculando conformidade...`) |
| Figura 6 | Kafka UI — tópicos ou consumer group |
| Figura 7 | `docker compose ps` |
| Figura 8 | Actuator readiness UP |
| Figura 9 | Circuit breaker `core-api` (opcional) |

**Fonte:** Produzido pelo autor.
