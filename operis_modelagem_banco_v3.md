q# Modelagem de Banco de Dados — Operis (v3)

---

## Visão Geral

O banco de dados do Operis é estruturado em torno de duas entidades centrais separadas por design: `users` (quem opera o sistema — registra, consulta, edita) e `colaboradores` (quem é monitorado pelo sistema). Um `user` nunca é "dono" de um dado; ele é sempre o **agente que realizou uma ação**. Um colaborador pode existir sem jamais ter conta de acesso.

Mudanças desta versão em relação à v2:
- Nova tabela `solicitacoes_epi` — colaborador solicita troca/reposição de EPI sem precisar de login, identificado pelo CPF

---

## Distribuição por Módulo (Microserviço)

| Tabela | Módulo | Banco |
|---|---|---|
| `users` | `operis-iam` | PostgreSQL `operis_iam` |
| `setores` | `operis-core` | PostgreSQL `operis_core` |
| `cargos` | `operis-core` | PostgreSQL `operis_core` |
| `colaboradores` | `operis-core` | PostgreSQL `operis_core` |
| `epis` | `operis-core` | PostgreSQL `operis_core` |
| `colaborador_epis` | `operis-core` | PostgreSQL `operis_core` |
| `solicitacoes_epi` | `operis-core` | PostgreSQL `operis_core` |
| `treinamentos` | `operis-core` | PostgreSQL `operis_core` |
| `colaborador_treinamentos` | `operis-core` | PostgreSQL `operis_core` |
| `exames_ocupacionais` | `operis-core` | PostgreSQL `operis_core` |
| `incidentes` | `operis-core` | PostgreSQL `operis_core` |
| `incidente_colaboradores` | `operis-core` | PostgreSQL `operis_core` |
| `conformidade_colaborador` | `operis-dashboard` | PostgreSQL `operis_dashboard` |
| `conformidade_setor` | `operis-dashboard` | PostgreSQL `operis_dashboard` |
| `riscos_operacionais` | `operis-dashboard` | PostgreSQL `operis_dashboard` |
| `audit_logs` | `operis-audit` | MongoDB `operis_audit` |

---

## Tabelas

---

## Módulo: operis-iam

---

### `users`

Usuários com acesso ao sistema. Criados exclusivamente por administradores (RF-01, RF-02).

> `users` representa **quem age no sistema**, não quem "possui" dados. O campo `registrado_por` em outras tabelas sempre referencia `users.id` com essa semântica.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `nome` | `VARCHAR(150)` | NOT NULL | Nome completo |
| `email` | `VARCHAR(255)` | NOT NULL, UNIQUE | E-mail de acesso |
| `senha_hash` | `VARCHAR(255)` | NOT NULL | Senha criptografada (bcrypt) |
| `perfil` | `ENUM` | NOT NULL | `ADMINISTRADOR`, `GESTOR`, `TECNICO` |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação sem exclusão física |
| `criado_por` | `UUID` | FK → users.id, NULLABLE | Admin que criou este usuário (null = seed inicial) |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |
| `atualizado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data da última atualização |

---

## Módulo: operis-core

---

### `setores`

Unidades organizacionais da empresa. Todo colaborador deve estar vinculado a um setor (RN-02, RF-03).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `nome` | `VARCHAR(150)` | NOT NULL, UNIQUE | Nome do setor |
| `descricao` | `TEXT` | NULLABLE | Descrição opcional |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `registrado_por` | `UUID` | NOT NULL | ID do user que criou (referência lógica ao IAM) |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |
| `atualizado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data da última atualização |

---

### `cargos`

Catálogo de cargos e funções da organização. Extraído como entidade para normalização, reuso entre colaboradores e rastreamento histórico (RF-03).

> Manter `cargos` como entidade evita inconsistências de digitação livre e permite filtros/relatórios por cargo no dashboard.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `nome` | `VARCHAR(150)` | NOT NULL, UNIQUE | Nome do cargo (ex: Técnico de Segurança do Trabalho) |
| `descricao` | `TEXT` | NULLABLE | Descrição das atribuições |
| `nivel_risco` | `ENUM` | NOT NULL, DEFAULT `NORMAL` | `NORMAL`, `ELEVADO`, `CRITICO` — influencia cálculo de risco (RF-11) |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `colaboradores`

Entidade operacional monitorada pelo sistema. Pode existir sem conta de acesso (RF-03, RN-02).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `setor_id` | `UUID` | FK → setores.id, NOT NULL | Setor ao qual pertence |
| `cargo_id` | `UUID` | FK → cargos.id, NOT NULL | Cargo ou função |
| `user_id` | `UUID` | NULLABLE, UNIQUE | ID do user vinculado (referência lógica ao IAM, opcional, 1:1) |
| `registrado_por` | `UUID` | NOT NULL | ID do user que cadastrou (referência lógica ao IAM) |
| `nome` | `VARCHAR(150)` | NOT NULL | Nome completo |
| `cpf` | `VARCHAR(14)` | NOT NULL, UNIQUE | CPF (formato: 000.000.000-00) |
| `matricula` | `VARCHAR(50)` | NULLABLE, UNIQUE | Matrícula interna da empresa |
| `data_admissao` | `DATE` | NOT NULL | Data de admissão |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |
| `atualizado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data da última atualização |

---

### `epis`

Catálogo de Equipamentos de Proteção Individual disponíveis no sistema (RF-04).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `nome` | `VARCHAR(150)` | NOT NULL | Nome do EPI |
| `descricao` | `TEXT` | NULLABLE | Descrição detalhada |
| `ca_numero` | `VARCHAR(20)` | NULLABLE | Número do Certificado de Aprovação |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `colaborador_epis`

Vinculação de EPIs a colaboradores, com controle de validade (RF-04, RN-01, RN-03).

> Mapeada como `@Entity` própria no Spring — não como `@ManyToMany` simples, pois carrega atributos extras.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `colaborador_id` | `UUID` | FK → colaboradores.id, NOT NULL | Colaborador que recebeu o EPI |
| `epi_id` | `UUID` | FK → epis.id, NOT NULL | EPI entregue |
| `registrado_por` | `UUID` | NOT NULL | ID do user que registrou a entrega (referência lógica ao IAM) |
| `data_entrega` | `DATE` | NOT NULL | Data de entrega do EPI |
| `data_validade` | `DATE` | NOT NULL | Data de vencimento do EPI |
| `status` | `ENUM` | NOT NULL, calculado | `VALIDO`, `VENCIDO`, `PENDENTE_RENOVACAO` |
| `observacoes` | `TEXT` | NULLABLE | Observações sobre a entrega |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `solicitacoes_epi`

Solicitações de troca ou reposição de EPI feitas pelos colaboradores, **sem necessidade de login** (identificação por CPF).

> O colaborador acessa um formulário público, informa o CPF e o sistema localiza e vincula a solicitação automaticamente ao colaborador cadastrado. Não exige criação de conta nem autenticação. O gestor/técnico responde a solicitação pelo painel autenticado.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `colaborador_id` | `UUID` | FK → colaboradores.id, NOT NULL | Colaborador identificado pelo CPF informado |
| `epi_id` | `UUID` | FK → epis.id, NOT NULL | EPI solicitado |
| `motivo` | `TEXT` | NOT NULL | Motivo da solicitação (ex: "Luva rasgou durante operação") |
| `status` | `ENUM` | NOT NULL, DEFAULT `PENDENTE` | `PENDENTE`, `APROVADA`, `REJEITADA`, `ENTREGUE` |
| `observacao_resposta` | `TEXT` | NULLABLE | Resposta ou justificativa do gestor ao tratar a solicitação |
| `atendida_por` | `UUID` | NULLABLE | ID do user que tratou a solicitação (referência lógica ao IAM) |
| `atendida_em` | `TIMESTAMP` | NULLABLE | Data/hora em que a solicitação foi tratada |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data/hora da solicitação |
| `atualizado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data da última atualização |

**Fluxo de status:**
```
PENDENTE → APROVADA → ENTREGUE
         → REJEITADA
```

**Endpoint público (sem JWT):**
```
POST /api/public/solicitacoes/epi
Body: { cpf, epi_id, motivo }
```

**Endpoints autenticados (GESTOR / TECNICO):**
```
GET    /api/solicitacoes/epi             → lista todas (com filtros)
GET    /api/solicitacoes/epi/{id}        → detalhe
PATCH  /api/solicitacoes/epi/{id}/status → atualiza status + observacao_resposta
```

---

### `treinamentos`

Catálogo de treinamentos obrigatórios e opcionais disponíveis no sistema (RF-05).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `nome` | `VARCHAR(150)` | NOT NULL | Nome do treinamento |
| `descricao` | `TEXT` | NULLABLE | Descrição detalhada |
| `carga_horaria` | `INTEGER` | NULLABLE | Carga horária em horas |
| `validade_dias` | `INTEGER` | NOT NULL | Duração da validade em dias |
| `obrigatorio` | `BOOLEAN` | NOT NULL, DEFAULT true | Se é obrigatório para conformidade |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `colaborador_treinamentos`

Registro de realização de treinamentos por colaboradores, com controle de validade (RF-05, RN-01, RN-03).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `colaborador_id` | `UUID` | FK → colaboradores.id, NOT NULL | Colaborador que realizou |
| `treinamento_id` | `UUID` | FK → treinamentos.id, NOT NULL | Treinamento realizado |
| `registrado_por` | `UUID` | NOT NULL | ID do user que registrou (referência lógica ao IAM) |
| `data_realizacao` | `DATE` | NOT NULL | Data de realização |
| `data_validade` | `DATE` | NOT NULL | Data de vencimento |
| `instituicao` | `VARCHAR(150)` | NULLABLE | Empresa/instituição que ministrou |
| `status` | `ENUM` | NOT NULL, calculado | `VALIDO`, `VENCIDO`, `PENDENTE` |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `exames_ocupacionais`

Registro de exames ocupacionais dos colaboradores, com controle de vencimento (RF-06, RN-01, RN-03).

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `colaborador_id` | `UUID` | FK → colaboradores.id, NOT NULL | Colaborador examinado |
| `registrado_por` | `UUID` | NOT NULL | ID do user que registrou (referência lógica ao IAM) |
| `tipo` | `ENUM` | NOT NULL | `ADMISSIONAL`, `PERIODICO`, `DEMISSIONAL`, `RETORNO`, `MUDANCA_FUNCAO` |
| `data_realizacao` | `DATE` | NOT NULL | Data de realização |
| `data_validade` | `DATE` | NOT NULL | Data de vencimento |
| `resultado` | `ENUM` | NOT NULL | `APTO`, `APTO_COM_RESTRICAO`, `INAPTO` |
| `medico_responsavel` | `VARCHAR(150)` | NULLABLE | Nome do médico responsável |
| `crm_medico` | `VARCHAR(20)` | NULLABLE | CRM do médico responsável |
| `observacoes` | `TEXT` | NULLABLE | Observações adicionais |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |

---

### `incidentes`

Registro de incidentes de segurança do trabalho (RF-07, RF-08, RN-04, RN-07).

> Incidentes **nunca são deletados** — apenas desativados (RN-07). O campo `registrado_por` indica quem fez o registro no sistema, não quem "é responsável" pelo incidente.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `setor_id` | `UUID` | FK → setores.id, NOT NULL | Setor onde ocorreu |
| `registrado_por` | `UUID` | NOT NULL | ID do user que registrou (referência lógica ao IAM) |
| `titulo` | `VARCHAR(255)` | NOT NULL | Título descritivo |
| `descricao` | `TEXT` | NOT NULL | Narrativa detalhada do ocorrido |
| `classificacao` | `ENUM` | NOT NULL | `QUASE_ACIDENTE`, `ACIDENTE_SEM_AFASTAMENTO`, `ACIDENTE_COM_AFASTAMENTO`, `FATAL` |
| `causa_raiz` | `TEXT` | NULLABLE | Análise de causa raiz (preenchida após investigação) |
| `medidas_corretivas` | `TEXT` | NULLABLE | Medidas adotadas após o incidente |
| `data_ocorrencia` | `DATE` | NOT NULL | Data em que o incidente ocorreu |
| `hora_ocorrencia` | `TIME` | NULLABLE | Hora aproximada do ocorrido |
| `ativo` | `BOOLEAN` | NOT NULL, DEFAULT true | Desativação lógica (nunca deletar) |
| `criado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data de criação |
| `atualizado_em` | `TIMESTAMP` | NOT NULL, DEFAULT now() | Data da última atualização |

---

### `incidente_colaboradores`

Associação N:N entre incidentes e colaboradores, com detalhamento do papel de cada envolvido (RF-08, RN-04).

> Registra **como** cada colaborador participou do incidente — vítima, testemunha ou responsável — e dados clínicos e trabalhistas individuais.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `incidente_id` | `UUID` | FK → incidentes.id, NOT NULL | Incidente relacionado |
| `colaborador_id` | `UUID` | FK → colaboradores.id, NOT NULL | Colaborador envolvido |
| `papel` | `ENUM` | NOT NULL | `VITIMA`, `TESTEMUNHA`, `RESPONSAVEL_DIRETO` |
| `houve_lesao` | `BOOLEAN` | NOT NULL, DEFAULT false | Indica se o colaborador sofreu lesão |
| `descricao_lesao` | `TEXT` | NULLABLE | Descrição da lesão (preenchida se `houve_lesao = true`) |
| `parte_corpo_atingida` | `VARCHAR(100)` | NULLABLE | Parte do corpo afetada (ex: mão direita, coluna) |
| `houve_afastamento` | `BOOLEAN` | NOT NULL, DEFAULT false | Indica se houve afastamento do trabalho |
| `dias_afastamento` | `INTEGER` | NULLABLE, CHECK >= 0 | Quantidade de dias afastados |
| `data_retorno_prevista` | `DATE` | NULLABLE | Data prevista de retorno ao trabalho |
| `observacoes` | `TEXT` | NULLABLE | Informações adicionais sobre o envolvimento |

**Constraint:** `UNIQUE (incidente_id, colaborador_id)`

---

## Módulo: operis-dashboard

---

### `conformidade_colaborador`

Índice de conformidade calculado individualmente por colaborador (RF-09).

> Separada de `conformidade_setor` para evitar mistura de granularidades. Permite rastrear a evolução de conformidade de cada colaborador ao longo do tempo.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `colaborador_id` | `UUID` | NOT NULL | ID do colaborador (referência lógica ao CORE) |
| `setor_id` | `UUID` | NOT NULL | ID do setor (referência lógica ao CORE) |
| `epis_total` | `INTEGER` | NOT NULL | Total de EPIs exigidos |
| `epis_validos` | `INTEGER` | NOT NULL | EPIs dentro da validade |
| `treinamentos_total` | `INTEGER` | NOT NULL | Total de treinamentos obrigatórios |
| `treinamentos_validos` | `INTEGER` | NOT NULL | Treinamentos dentro da validade |
| `exames_total` | `INTEGER` | NOT NULL | Total de exames exigidos |
| `exames_validos` | `INTEGER` | NOT NULL | Exames dentro da validade |
| `perc_epis` | `FLOAT` | NOT NULL | % EPIs válidos (0–100) |
| `perc_treinamentos` | `FLOAT` | NOT NULL | % treinamentos válidos (0–100) |
| `perc_exames` | `FLOAT` | NOT NULL | % exames válidos (0–100) |
| `indice_conformidade` | `FLOAT` | NOT NULL | Índice geral ponderado (0–100) |
| `conforme` | `BOOLEAN` | NOT NULL | `true` se índice ≥ limiar definido nas regras |
| `calculado_em` | `TIMESTAMP` | NOT NULL | Data/hora do cálculo |

---

### `conformidade_setor`

Índice de conformidade agregado por setor (RF-09, RF-13).

> Calculado a partir dos dados de `conformidade_colaborador` do setor. Permite que o dashboard exiba o estado do setor sem varrer todas as tabelas operacionais.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `setor_id` | `UUID` | NOT NULL | ID do setor (referência lógica ao CORE) |
| `total_colaboradores` | `INTEGER` | NOT NULL | Total de colaboradores ativos no setor |
| `colaboradores_conformes` | `INTEGER` | NOT NULL | Colaboradores com `conforme = true` |
| `perc_epis` | `FLOAT` | NOT NULL | Média de EPIs válidos no setor (0–100) |
| `perc_treinamentos` | `FLOAT` | NOT NULL | Média de treinamentos válidos (0–100) |
| `perc_exames` | `FLOAT` | NOT NULL | Média de exames válidos (0–100) |
| `indice_conformidade` | `FLOAT` | NOT NULL | Índice médio ponderado do setor (0–100) |
| `calculado_em` | `TIMESTAMP` | NOT NULL | Data/hora do cálculo |

---

### `riscos_operacionais`

Score e classificação de risco operacional por setor (RF-10, RF-11, RF-12).

> Combina dados de `conformidade_setor` com taxa de incidentes para gerar o score final. O campo `periodo_referencia` permite comparação histórica no dashboard.

| Coluna | Tipo | Restrições | Descrição |
|---|---|---|---|
| `id` | `UUID` | PK | Identificador único |
| `setor_id` | `UUID` | NOT NULL | ID do setor (referência lógica ao CORE) |
| `periodo_referencia` | `DATE` | NOT NULL | Mês/ano de referência do cálculo |
| `total_incidentes` | `INTEGER` | NOT NULL | Total de incidentes no período |
| `incidentes_com_afastamento` | `INTEGER` | NOT NULL | Incidentes que geraram afastamento |
| `total_dias_afastamento` | `INTEGER` | NOT NULL | Soma de dias de afastamento no período |
| `taxa_incidentes` | `FLOAT` | NOT NULL | Incidentes por 100 colaboradores no período |
| `indice_conformidade_setor` | `FLOAT` | NOT NULL | Snapshot do índice de conformidade na data |
| `score_risco` | `FLOAT` | NOT NULL | Score final calculado (0–100) |
| `classificacao_risco` | `ENUM` | NOT NULL | `BAIXO`, `MEDIO`, `ALTO`, `CRITICO` |
| `calculado_em` | `TIMESTAMP` | NOT NULL | Data/hora do cálculo |

**Constraint:** `UNIQUE (setor_id, periodo_referencia)`

---

## Módulo: operis-audit

---

### `audit_logs`

Rastreamento de todas as ações relevantes realizadas no sistema (RF-15, RF-16, RNF-06).

> Implementado como `@Document` no **MongoDB**. O relacionamento com `users` é lógico (por `user_id`), sem FK física. Os campos `payload_antes` e `payload_depois` são documentos BSON nativos, sem schema fixo.
> **Desnormalização intencional:** `user_nome` e `user_perfil` são copiados no momento do registro para imutabilidade histórica — o log não muda se o usuário for editado ou desativado.

| Campo | Tipo (BSON) | Obrigatório | Descrição |
|---|---|---|---|
| `_id` | `ObjectId` | Sim | Identificador MongoDB |
| `user_id` | `UUID` | Não | ID do usuário que agiu (null = ação do sistema ou solicitação anônima) |
| `user_nome` | `String` | Não | Nome do usuário no momento da ação (desnormalizado) |
| `user_perfil` | `String` | Não | Perfil do usuário no momento da ação (desnormalizado) |
| `entidade` | `String` | Sim | Nome da tabela/entidade afetada (ex: `colaboradores`, `solicitacoes_epi`) |
| `entidade_id` | `UUID` | Sim | ID do registro afetado |
| `acao` | `String` | Sim | `CRIAR`, `EDITAR`, `DESATIVAR`, `REATIVAR`, `CONSULTAR`, `LOGIN`, `LOGOUT`, `FALHA_LOGIN`, `SOLICITACAO_EPI` |
| `payload_antes` | `Document` | Não | Estado completo do registro antes da ação |
| `payload_depois` | `Document` | Não | Estado completo do registro após a ação |
| `campos_alterados` | `Array<String>` | Não | Lista dos campos que mudaram |
| `ip_origem` | `String` | Não | IP do cliente (suporte a IPv6) |
| `user_agent` | `String` | Não | Navegador/cliente HTTP |
| `metodo_http` | `String` | Não | Método da requisição (GET, POST, PUT, PATCH, DELETE) |
| `rota` | `String` | Não | Rota da API acessada |
| `criado_em` | `Date` | Sim | Data/hora da ação |

---

## Relacionamentos

| Tabela origem | Cardinalidade | Tabela destino | Descrição |
|---|---|---|---|
| `users` | 1 : N | `users` | Um admin cria outros usuários (`criado_por`) |
| `users` | 1 : 0..1 | `colaboradores` | Um user pode estar vinculado a um colaborador |
| `setores` | 1 : N | `colaboradores` | Um setor contém muitos colaboradores |
| `cargos` | 1 : N | `colaboradores` | Um cargo é ocupado por muitos colaboradores |
| `colaboradores` | 1 : N | `colaborador_epis` | Um colaborador recebe muitos EPIs ao longo do tempo |
| `epis` | 1 : N | `colaborador_epis` | Um EPI é entregue a muitos colaboradores |
| `colaboradores` | 1 : N | `solicitacoes_epi` | Um colaborador faz muitas solicitações de EPI |
| `epis` | 1 : N | `solicitacoes_epi` | Um EPI pode ser solicitado muitas vezes |
| `colaboradores` | 1 : N | `colaborador_treinamentos` | Um colaborador realiza muitos treinamentos |
| `treinamentos` | 1 : N | `colaborador_treinamentos` | Um treinamento é realizado por muitos colaboradores |
| `colaboradores` | 1 : N | `exames_ocupacionais` | Um colaborador realiza muitos exames ao longo do tempo |
| `setores` | 1 : N | `incidentes` | Um setor possui muitos incidentes |
| `incidentes` | 1 : N | `incidente_colaboradores` | Um incidente envolve muitos colaboradores |
| `colaboradores` | 1 : N | `incidente_colaboradores` | Um colaborador aparece em muitos incidentes |
| `colaboradores` | 1 : N | `conformidade_colaborador` | Histórico de conformidade individual |
| `setores` | 1 : N | `conformidade_setor` | Histórico de conformidade agregada do setor |
| `setores` | 1 : N | `riscos_operacionais` | Histórico de risco operacional por período |

> **Nota sobre referências entre módulos:** As colunas `registrado_por`, `user_id`, `atendida_por`, `colaborador_id` e `setor_id` em tabelas do `operis-core` e `operis-dashboard` são **referências lógicas** — não existem FKs físicas entre bancos diferentes. A integridade é garantida pela camada de aplicação.

---

## Enums do domínio

| Enum | Módulo | Valores |
|---|---|---|
| `users.perfil` | `operis-iam` | `ADMINISTRADOR`, `GESTOR`, `TECNICO` |
| `cargos.nivel_risco` | `operis-core` | `NORMAL`, `ELEVADO`, `CRITICO` |
| `colaborador_epis.status` | `operis-core` | `VALIDO`, `VENCIDO`, `PENDENTE_RENOVACAO` |
| `solicitacoes_epi.status` | `operis-core` | `PENDENTE`, `APROVADA`, `REJEITADA`, `ENTREGUE` |
| `colaborador_treinamentos.status` | `operis-core` | `VALIDO`, `VENCIDO`, `PENDENTE` |
| `exames_ocupacionais.tipo` | `operis-core` | `ADMISSIONAL`, `PERIODICO`, `DEMISSIONAL`, `RETORNO`, `MUDANCA_FUNCAO` |
| `exames_ocupacionais.resultado` | `operis-core` | `APTO`, `APTO_COM_RESTRICAO`, `INAPTO` |
| `incidentes.classificacao` | `operis-core` | `QUASE_ACIDENTE`, `ACIDENTE_SEM_AFASTAMENTO`, `ACIDENTE_COM_AFASTAMENTO`, `FATAL` |
| `incidente_colaboradores.papel` | `operis-core` | `VITIMA`, `TESTEMUNHA`, `RESPONSAVEL_DIRETO` |
| `riscos_operacionais.classificacao_risco` | `operis-dashboard` | `BAIXO`, `MEDIO`, `ALTO`, `CRITICO` |
| `audit_logs.acao` | `operis-audit` | `CRIAR`, `EDITAR`, `DESATIVAR`, `REATIVAR`, `CONSULTAR`, `LOGIN`, `LOGOUT`, `FALHA_LOGIN`, `SOLICITACAO_EPI` |

---

## Resumo das tabelas

| Tabela | Módulo | Banco | Tipo | Requisitos |
|---|---|---|---|---|
| `users` | `operis-iam` | PostgreSQL `operis_iam` | Operacional | RF-01, RF-02 |
| `setores` | `operis-core` | PostgreSQL `operis_core` | Operacional | RF-03 |
| `cargos` | `operis-core` | PostgreSQL `operis_core` | Catálogo | RF-03 |
| `colaboradores` | `operis-core` | PostgreSQL `operis_core` | Operacional | RF-03, RN-02 |
| `epis` | `operis-core` | PostgreSQL `operis_core` | Catálogo | RF-04 |
| `colaborador_epis` | `operis-core` | PostgreSQL `operis_core` | Junção com atributos | RF-04, RN-01, RN-03 |
| `solicitacoes_epi` | `operis-core` | PostgreSQL `operis_core` | Operacional | RF-04 |
| `treinamentos` | `operis-core` | PostgreSQL `operis_core` | Catálogo | RF-05 |
| `colaborador_treinamentos` | `operis-core` | PostgreSQL `operis_core` | Junção com atributos | RF-05, RN-01, RN-03 |
| `exames_ocupacionais` | `operis-core` | PostgreSQL `operis_core` | Operacional | RF-06, RN-01, RN-03 |
| `incidentes` | `operis-core` | PostgreSQL `operis_core` | Operacional | RF-07, RN-04, RN-07 |
| `incidente_colaboradores` | `operis-core` | PostgreSQL `operis_core` | Junção enriquecida | RF-08, RN-04 |
| `conformidade_colaborador` | `operis-dashboard` | PostgreSQL `operis_dashboard` | Calculado | RF-09 |
| `conformidade_setor` | `operis-dashboard` | PostgreSQL `operis_dashboard` | Calculado agregado | RF-09, RF-13 |
| `riscos_operacionais` | `operis-dashboard` | PostgreSQL `operis_dashboard` | Calculado | RF-10, RF-11, RF-12 |
| `audit_logs` | `operis-audit` | MongoDB `operis_audit` | Documento | RF-15, RF-16, RNF-06 |

---

## Observações de Implementação (Spring Boot / JPA)

### Referências entre módulos — sem FK física

Em microserviços, cada banco é isolado. Colunas como `registrado_por`, `colaborador_id` no dashboard e `user_id` no core são UUIDs simples — **sem `@ManyToOne` apontando para outro banco**. A integridade é responsabilidade da aplicação.

```java
// ✅ correto em operis-core — referência lógica ao IAM
@Column(name = "registrado_por", nullable = false)
private UUID registradoPor;

// ❌ errado — não existe FK entre bancos diferentes
@ManyToOne
@JoinColumn(name = "registrado_por")
private User registradoPor;
```

### Endpoint público para solicitação de EPI — sem JWT

```java
// SecurityConfig do operis-core
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/public/**").permitAll()  // ← solicitações anônimas
    .anyRequest().authenticated()
)
```

```java
// SolicitacaoEpiPublicController.java
@RestController
@RequestMapping("/api/public/solicitacoes/epi")
public class SolicitacaoEpiPublicController {

    @PostMapping
    public ResponseEntity<SolicitacaoEpiResponse> solicitar(
            @Valid @RequestBody SolicitacaoEpiRequest request
    ) {
        // 1. Busca colaborador pelo CPF
        // 2. Cria solicitação com status PENDENTE
        // 3. Publica evento Kafka: core.solicitacao-epi.criada
        return ResponseEntity.status(HttpStatus.CREATED).body(...);
    }
}
```

### Entidades de junção com atributos

`colaborador_epis`, `colaborador_treinamentos` e `incidente_colaboradores` devem ser mapeadas como `@Entity` próprias — nunca como `@ManyToMany` — pois carregam atributos além das chaves.

### Jobs de indicadores — ordem obrigatória

```java
@Scheduled(cron = "0 0 * * * *")       // horário — colaborador
public void calcularConformidadeColaboradores() { ... }

@Scheduled(cron = "0 10 * * * *")      // 10min depois — setor
public void calcularConformidadeSetores() { ... }

@Scheduled(cron = "0 0 1 * * *")       // fechamento do mês — risco
public void calcularRiscoOperacional() { ... }
```

`conformidade_setor` sempre depois de `conformidade_colaborador`.
