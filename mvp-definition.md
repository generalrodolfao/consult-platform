# MVP — Plataforma de Gestão para Consultorias de TI

## Avaliação do Estudo e Definição do Produto Mínimo Viável

---

# 1. Avaliação do Estudo de Mercado

## 1.1 O Que o Estudo Revelou

A pesquisa cobriu **19 ferramentas** (9 de gestão de projetos + 10 de PSA/time tracking) e **10 consultorias globais** (Accenture a McKinsey). O diagnóstico central:

### Problema Estrutural do Mercado

Consultorias de TI de **20-200 pessoas** usam em média **4 a 6 ferramentas** para gerir suas operações:

| Função | Ferramenta Típica |
|---|---|
| Projetos / Tarefas | Jira, Asana, ClickUp |
| Timesheet | Harvest, Clockify, Tempo |
| Financeiro | QuickBooks, Excel |
| Alocação | Float, Excel |
| CRM | Salesforce, HubSpot |
| People Management | BambooHR, Excel |

**Consequência:** dados fragmentados, retrabalho manual, visibilidade de margem apenas no fechamento do mês, decisões baseadas em dados defasados.

### Gap Central Nenhum Concorrente Resolve

**NENHUMA** ferramenta do mercado conecta de forma nativa e em tempo real os três pilares críticos de uma consultoria de TI:

```
      ┌─────────────┐
      │   Projetos   │
      │(sprints,     │
      │ tarefas,     │◄──────────┐
      │ backlog)     │          │
      └──────┬───────┘          │
             │                  │
             ▼                  │
      ┌─────────────┐          │
      │  Financeiro  │          │ Dados fragmentados
      │(budget,      │◄─────────┤ em silos separados
      │ margem,      │          │
      │ billing)     │          │
      └──────┬───────┘          │
             │                  │
             ▼                  │
      ┌─────────────┐          │
      │   Pessoas    │          │
      │(alocação,    │◄─────────┘
      │ skills,      │
      │ capacity)    │
      └─────────────┘
```

**Kantata** chega mais perto, mas é cara (sob consulta), complexa (implementação de meses) e não atende métodos ágeis. **Teamwork e Scoro** têm gaps em IA e profundidade financeira. **Productive** é melhor para agências que consultorias de TI.

## 1.2 Oportunidade Identificada

| Fator | Evidência |
|---|---|
| Mercado fragmentado | 4-6 ferramentas por consultoria |
| Nenhum unificador | Kantata é o mais próximo, mas caro + complexo |
| IA é oportunidade verde | Ninguém oferece IA completa de gestão |
| Mercado Brasil/LATAM | Zero PSAs atendem NF-e, SPED, ERPs locais |
| Consultorias médias (20-200) | Mal servidas: ferramentas simples ou complexas demais |
| Global delivery ignorado | Modelo de entrega global sem suporte adequado |

---

# 2. Definição do MVP

## 2.1 Filosofia do MVP

> **"Um produto que integra projetos, horas e margem em tempo real — com IA que antecipa problemas antes que eles aconteçam."**

### Princípios

1. **Uma plataforma, não 5 ferramentas** — acabar com a fragmentação
2. **Margem em tempo real** — cada hora lançada atualiza o P&L do projeto
3. **IA útil desde o dia 1** — não como buzzword, mas como funcionalidade prática
4. **Curva de aprendizado zero** — qualquer consultor usa em minutos
5. **Feito para o mercado que o mercado ignora** — médias consultorias de TI

## 2.2 Público-Alvo do MVP

| Critério | Perfil |
|---|---|
| **Tamanho** | 20-200 pessoas |
| **Tipo** | Consultoria de TI, Software House, Agência Tech |
| **Modelo** | Projetos T&M (Time & Materials) e Fixed Price |
| **Dores** | Margem invisível, retrabalho manual, dados fragmentados |
| **Tech stack** | Jira + Harvest + Excel + Slack (ou similar) |
| **Maturação** | Já usam metodologias ágeis, têm timesheet, querem crescer |

## 2.3 Pilares do MVP

O MVP entrega **3 pilares integrados** em uma única plataforma:

```
┌─────────────────────────────────────────────────────┐
│                    PROJETOS                          │
│  Kanban │ Scrum │ Sprints │ Tarefas │ Backlog       │
│  Epic → Story → Task → Subtask │ Story Points       │
└────────────────────┬────────────────────────────────┘
                     │ Cada tarefa tem horas reais
                     ▼
┌─────────────────────────────────────────────────────┐
│                  TIMESHEET + MARGEM                   │
│  Apontamento │ Aprovação │ Budget vs Actual          │
│  Horas faturáveis │ Não-faturáveis │ Margem real     │
└────────────────────┬────────────────────────────────┘
                     │ Cada pessoa tem alocação
                     ▼
┌─────────────────────────────────────────────────────┐
│              ALOCAÇÃO + CAPACIDADE                    │
│  Staffing │ Capacity │ Skills │ Bench                │
│  Disponibilidade │ Previsão de alocação              │
└─────────────────────────────────────────────────────┘
         │                    │
         ▼                    ▼
┌─────────────────────────────────────────────────────┐
│                   IA APLICADA                         │
│  Copiloto do PM │ Previsão de risco │ Geração        │
└─────────────────────────────────────────────────────┘
```

---

# 3. Funcionalidades do MVP

## 3.1 Projetos

### Essencial (MVP)

| Funcionalidade | Descrição | Prioridade |
|---|---|---|
| **Kanban** | Board com colunas customizáveis, drag-and-drop | P0 |
| **Scrum** | Sprints, planning, backlog, sprint backlog | P0 |
| **Tarefas** | Task com descrição, responsável, data, labels | P0 |
| **Hierarquia** | Epic → Story → Task → Subtask | P0 |
| **Story Points** | Estimativa por tarefa, velocity tracking | P0 |
| **Backlog** | Backlog priorizado com refinamento | P0 |
| **Templates** | Template de projeto reutilizável | P1 |
| **Dependências** | Bloqueio entre tarefas | P1 |
| **Checklists** | Checklist dentro de tarefas | P1 |

### Fora do MVP

- SAFe / LeSS
- Roadmaps/Gantt
- Portfolio management
- Baselines
- Swimlanes avançadas

## 3.2 Timesheet + Margem

### Essencial (MVP)

| Funcionalidade | Descrição | Prioridade |
|---|---|---|
| **Apontamento** | Timer start/stop + entrada manual por tarefa | P0 |
| **Aprovação** | Workflow de aprovação de horas (gestor) | P0 |
| **Horas faturáveis/não-faturáveis** | Classificação por tarefa/projeto | P0 |
| **Budget vs Actual** | Budget em horas, realizado vs planejado | P0 |
| **Margem em tempo real** | Receita - custo = margem, atualizada a cada hora | **P0** |
| **Custo por hora** | Rate por pessoa + senioridade | P0 |
| **Relatório de produtividade** | Horas lançadas vs disponíveis | P1 |

### Diferencial MVP — Margem em Tempo Real

Enquanto concorrentes mostram margem apenas no fechamento do mês, o MVP calcula **margem ao vivo**:

> Cada apontamento de hora → atualiza custo do projeto → compara com budget → mostra margem atual → alerta se margem cair abaixo do mínimo configurável.

## 3.3 Alocação + Capacidade

### Essencial (MVP)

| Funcionalidade | Descrição | Prioridade |
|---|---|---|
| **Cadastro de pessoas** | Nome, senioridade, skills, custo/hora | P0 |
| **Staffing** | Alocar pessoa a projeto com % de disponibilidade | P0 |
| **Capacity Planning básico** | Visão de quem está alocado, quanto, disponibilidade restante | P0 |
| **Skills Matrix** | Skills por pessoa com nível (Júnior/Pleno/Sênior) | P0 |
| **Bench tracking** | Pessoas não alocadas com tempo disponível | P1 |
| **Calendário de férias** | Férias bloqueiam disponibilidade | P1 |

### Diferencial MVP — Alocação com Impacto na Margem

Ao alocar uma pessoa a um projeto, o sistema **automaticamente calcula o custo** (rate da pessoa × horas alocadas) e mostra **o impacto na margem do projeto antes mesmo de a primeira hora ser lançada**.

## 3.4 Clientes

### Essencial (MVP)

| Funcionalidade | Descrição | Prioridade |
|---|---|---|
| **Cadastro de clientes** | Nome, contato, segmento | P0 |
| **Contratos** | Tipo (T&M, Fixed, Retainer), valor, data | P0 |
| **Visão por cliente** | Projetos, horas, margem, receita por cliente | P1 |

## 3.5 IA — Copiloto (Diferencial Estratégico)

### Essencial (MVP)

| Funcionalidade | Descrição | Prioridade |
|---|---|---|
| **Perguntas em linguagem natural** | "Qual a margem do projeto XPTO?" — resposta em tempo real | **P0** |
| **Resumo de projetos** | "Resuma o status do projeto ABC" — geração automática | **P0** |
| **Identificação de riscos** | Projetos com margem negativa, horas estouradas, atrasos | **P0** |
| **Geração de atas** | Transcrição de áudio + extração de action items | P1 |
| **Sugestão de alocação** | "Quem está disponível com skill React?" | P1 |

### Implementação Prática da IA no MVP

O copiloto usa **RAG (Retrieval-Augmented Generation)** sobre o próprio banco de dados da plataforma:

```
Usuário: "Qual projeto está com pior margem este mês?"
       ↓
Copiloto → consulta dados reais → gera resposta + gráfico
       ↓
"O projeto 'App Mobile Cliente X' está com margem de 12%,
23% abaixo do target de 35%. Os principais fatores são:
- 40h não-faturáveis lançadas por 3 consultores
- 2 sprints de atraso devido a blockers não resolvidos
- Taxa de utilização do time em 58% vs target de 75%"
```

---

# 4. Diferenciais Competitivos

## Diferencial 1: Triângulo Integrado em Tempo Real

**Projetos + Financeiro + Pessoas em um único modelo de dados.**

Enquanto concorrentes conectam sistemas via integração (Jira + Tempo + Excel), o MVP é **construído com um modelo de dados único** onde projetos, horas, margens e alocações são a mesma entidade.

### O que isso significa na prática:

| Situação | Concorrentes | Nosso MVP |
|---|---|---|
| Consultor lança hora | Vai para o Harvest. Budget não atualiza. | Margem do projeto atualiza em tempo real. Budget reage. |
| Gerente aloca pessoa | Alocação no Float. Custo não reflete no projeto. | Custo da pessoa já impacta margem prevista. |
| Cliente pede relatório | Gerente abre Jira + Harvest + Excel = 30min | Copiloto responde em 5 segundos. |
| Fechamento do mês | Planilha de conciliação. Surpresas. | Tudo já está consolidado. Margem conhecida. |

### Por que isso é um diferencial real:

> **Nenhum concorrente tem isso.** Kantata se aproxima mas é enterprise (US$ 50+/user/mês, implementação de meses). Teamwork e Scoro têm os módulos separados com integração frouxa. O MVP entrega integração **nativa e em tempo real** desde o dia 1, a um preço acessível (target ~US$ 19/user/mês).

## Diferencial 2: Copiloto de IA com Dados Reais

**Assistente conversacional que ENTENDE os dados da sua consultoria e RESPONDE em linguagem natural.**

Enquanto concorrentes oferecem IA genérica (gerar texto, reescrever descrições), o MVP oferece **IA contextual** que:

1. **Consulta dados reais** — não alucina porque usa RAG sobre os dados da plataforma
2. **Gera respostas acionáveis** — não apenas "o projeto está atrasado", mas "o projeto está atrasado porque o recurso X foi realocado e a sprint Y teve 40% de blockers"
3. **Age** — o copiloto pode criar tarefas, ajustar alocações, disparar alertas

### Comparação com concorrentes:

| Ferramenta | IA Oferecida | Limitação |
|---|---|---|
| **Jira (Rovo)** | Agentes, chat, automação | Limitado a issues. Sem financeiro. |
| **Monday (Sidekick)** | Agentes, workflows | Sem profundidade de dados. |
| **Teamwork (AI Teammates)** | Agentes especializados | IA créditos baseados em uso. |
| **Accelo (AI Agents)** | Preditivo, agentes | Caro, implementação complexa. |
| **Scoro (ELI)** | Assistente conversacional | Responde, não age. |
| **Nosso MVP** | **Responde + Age + Dados reais + Preço acessível** | — |

## Diferencial 3 (Bônus): Feito para o Mercado Ignorado

Consultorias de **20-200 pessoas** são o "meio do mercado" ignorado:

| Segmento | Opções Atuais | Problema |
|---|---|---|
| **Pequenas (< 20)** | Trello, Clockify | Funcionalidades insuficientes |
| **Nicho (20-200)** | **NOSSO MVP** | **Única opção que integra tudo com preço justo** |
| **Médias (200-500)** | Teamwork, Productive | Caros, complexos |
| **Grandes (> 500)** | Kantata, Accelo | Muito caros, implementação longa |

---

# 5. Arquitetura do MVP

## 5.1 Stack Tecnológica

```
Frontend: React + TypeScript + Tailwind
Mobile:   React Native (iOS + Android)
Backend:  Node.js + TypeScript
API:      GraphQL (leitura) + REST (escrita)
DB:       PostgreSQL
Cache:    Redis
AI:       RAG + LLM (Claude/GPT API)
Infra:    AWS ECS + RDS + ElastiCache
Realtime: WebSocket
```

## 5.2 Clean Architecture Simplificada

```
┌─────────────────────────────────────────┐
│              Presentation                │
│  Web App │ Mobile App │ API REST/GraphQL │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│            Application Layer             │
│  CopilotoUseCase │ StaffingUseCase      │
│  SprintUseCase │ TimesheetUseCase       │
│  BudgetUseCase │ ProjectUseCase         │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│              Domain Layer                │
│  Aggregate: Projeto, Sprint, Tarefa,    │
│  Alocacao, Apontamento, Contrato        │
│  Value Objects: Margem, Horas, Custo    │
│  Domain Events: HoraLancada,            │
│  ProjetoAtrasado, MargemBaixa          │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│            Infrastructure                │
│  PostgreSQL │ Redis │ LLM API           │
│  Event Bus │ File Storage │ Queue       │
└─────────────────────────────────────────┘
```

## 5.3 Bounded Contexts (DDD)

```
┌──────────────────┐  ┌──────────────────┐
│    Projetos      │  │   Timesheet      │
│                  │  │                  │
│ • Projeto        │  │ • Apontamento    │
│ • Sprint         │  │ • Aprovacao      │
│ • Tarefa         │  │ • Folha de horas │
│ • Backlog        │  │ • Custo/hora     │
│ • Epic/Story     │  │                  │
└────────┬─────────┘  └────────┬─────────┘
         │                     │
         ▼                     ▼
┌──────────────────────────────────────────┐
│              Financeiro                   │
│                                          │
│ • Budget • Margem • Receita • Custo      │
│ • Faturamento • Contrato • Rate Card     │
└──────────────────────────────────────────┘
         │                     │
         ▼                     ▼
┌──────────────────┐  ┌──────────────────┐
│   Alocacao       │  │  Clientes        │
│                  │  │                  │
│ • Pessoa         │  │ • Cliente        │
│ • Staffing       │  │ • Contrato       │
│ • Capacity       │  │ • SLA            │
│ • Skills Matrix  │  │ • Stakeholders   │
│ • Bench          │  │                  │
└──────────────────┘  └──────────────────┘
```

## 5.4 Modelo de Dados — Entidades Core

```
Projeto {
  id, nome, clienteId, tipo (tm/fixed), status,
  budgetHoras, budgetCusto, receitaPrevista,
  margemTarget (%), dataInicio, dataFim
}

Sprint {
  id, projetoId, nome, dataInicio, dataFim,
  totalStoryPoints, concluidoStoryPoints,
  horasPlanejadas, horasReais
}

Tarefa {
  id, sprintId, projetoId, tipo (epic/story/task/bug/subtask),
  titulo, descricao, responsavelId, storyPoints,
  status, prioridade, labels, horasEstimadas,
  horasReais → (SUM apontamentos), dataVencimento
}

Pessoa {
  id, nome, email, senioridade (junior/pleno/senior/lead),
  custoHora (rate interno), skills[],
  horasDisponiveisSemana, ferias[]
}

Alocacao {
  id, pessoaId, projetoId, dataInicio, dataFim,
  percentualAlocacao (ex: 0.5 = 50%), tipo (hard/soft)
}

Apontamento {
  id, pessoaId, projetoId, tarefaId,
  data, horas, tipo (faturavel/nao-faturavel),
  descricao, aprovadoPor, dataAprovacao
}

Contrato {
  id, clienteId, tipo (tm/fixed/retainer),
  valorTotal, taxaHoraria, horasContratadas,
  dataInicio, dataFim, milestones[]
}

MargemSnapshot {
  id, projetoId, data, receitaReconhecida,
  custoReal, margemPercentual, status (verde/amarelo/vermelho)
}
```

### Relacionamentos-Chave

```
Projeto 1──N Sprint 1──N Tarefa
Projeto 1──N Alocacao N──1 Pessoa
Projeto 1──1 Contrato N──1 Cliente
Tarefa 1──N Apontamento
Pessoa 1──N Alocacao
Pessoa 1──N Apontamento
Projeto 1──N MargemSnapshot
```

---

# 6. User Stories do MVP

## Épico 1: Gestão de Projetos

### Sprint 1 — Kanban + Tarefas

| ID | User Story | Esforço |
|---|---|---|
| US-001 | Como consultor, quero criar um projeto com nome, cliente, tipo e budget | 3 |
| US-002 | Como consultor, quero criar tarefas em um board Kanban com colunas customizáveis | 5 |
| US-003 | Como consultor, quero arrastar tarefas entre colunas para atualizar status | 3 |
| US-004 | Como consultor, quero criar tarefas no formato Epic → Story → Task → Subtask | 5 |
| US-005 | Como consultor, quero estimar tarefas com Story Points | 2 |
| US-006 | Como consultor, quero adicionar labels, responsável e data de vencimento às tarefas | 3 |
| US-007 | Como consultor, quero comentar em tarefas com menções a pessoas | 2 |

### Sprint 2 — Scrum

| ID | User Story | Esforço |
|---|---|---|
| US-008 | Como PM, quero criar sprints com data de início e fim vinculadas a um projeto | 3 |
| US-009 | Como PM, quero mover tarefas do backlog para a sprint | 2 |
| US-010 | Como PM, quero ver o velocity da squad (SP entregues por sprint) | 3 |
| US-011 | Como PM, quero ver o burndown da sprint atual | 5 |
| US-012 | Como PM, quero templates de projeto para acelerar a criação | 3 |

## Épico 2: Timesheet + Margem

| ID | User Story | Esforço |
|---|---|---|
| US-013 | Como consultor, quero apontar horas em uma tarefa com timer start/stop | 5 |
| US-014 | Como consultor, quero apontar horas manualmente (data, hora, descrição) | 3 |
| US-015 | Como consultor, quero classificar horas como faturável ou não-faturável | 2 |
| US-016 | Como gestor, quero aprovar ou rejeitar apontamentos de horas da minha equipe | 5 |
| US-017 | Como gestor, quero ver budget vs actual do projeto em horas e valor | 5 |
| US-018 | Como gestor, quero ver a margem do projeto em tempo real (receita - custo) | 5 |
| US-019 | Como gestor, quero configurar rate de custo por pessoa/senioridade | 2 |
| US-020 | Como gestor, quero receber alerta quando margem de um projeto cair abaixo do target | 3 |

## Épico 3: Alocação + Capacidade

| ID | User Story | Esforço |
|---|---|---|
| US-021 | Como gestor, quero cadastrar pessoas com nome, senioridade, skills e custo/hora | 3 |
| US-022 | Como gestor, quero alocar uma pessoa a um projeto com % de disponibilidade | 5 |
| US-023 | Como gestor, quero ver quem está alocado em quê (visão de capacidade) | 5 |
| US-024 | Como gestor, quero ver pessoas disponíveis (bench) com skills | 3 |
| US-025 | Como gestor, quero registrar férias que bloqueiam disponibilidade | 2 |
| US-026 | Como gestor, quero ver a skills matrix da equipe por categoria/nível | 3 |

## Épico 4: IA — Copiloto

| ID | User Story | Esforço |
|---|---|---|
| US-027 | Como gestor, quero perguntar "qual a margem do projeto X?" e receber resposta com dados reais | 8 |
| US-028 | Como gestor, quero perguntar "quais projetos estão com margem negativa?" e receber lista | 5 |
| US-029 | Como gestor, quero que o sistema identifique e destaque projetos em risco | 5 |
| US-030 | Como gestor, quero "resuma o status da sprint atual" com dados de progresso | 5 |
| US-031 | Como gestor, quero perguntar "quem está disponível com skill React sênior?" | 3 |
| US-032 | Como gestor, quero receber um daily summary automático dos projetos no meu email/Slack | 3 |

## Épico 5: Clientes

| ID | User Story | Esforço |
|---|---|---|
| US-033 | Como gestor, quero cadastrar clientes com informações de contato | 2 |
| US-034 | Como gestor, quero criar contratos vinculados a clientes (T&M, Fixed, Retainer) | 5 |
| US-035 | Como gestor, quero ver todos os projetos de um cliente e suas métricas agregadas | 3 |

## Épico 6: Dashboard

| ID | User Story | Esforço |
|---|---|---|
| US-036 | Como gestor, quero um dashboard executivo com margem consolidada, utilization e projetos em risco | 5 |
| US-037 | Como consultor, quero ver meu dashboard pessoal (minhas tarefas, horas do dia, alocação) | 3 |
| US-038 | Como financeiro, quero ver receita vs custo por projeto e por cliente | 5 |

---

# 7. Roadmap do MVP

## Fase 0 — Fundação (Semanas 1-4)

- Setup de infraestrutura (AWS, CI/CD)
- Modelo de dados core (Projeto, Tarefa, Pessoa, Apontamento)
- Autenticação + RBAC básico (Admin, Gestor, Consultor)
- API GraphQL básica

**Entregável:** Plataforma rodando com cadastro de projetos e pessoas.

## Fase 1 — Projetos + Timesheet (Semanas 5-10)

- Kanban board com drag-and-drop
- Hierarquia Epic → Story → Task → Subtask
- Sprints + backlog
- Apontamento de horas (timer + manual)
- Budget vs Actual
- Margem em tempo real

**Entregável:** Consultor consegue criar tarefas, participar de sprints e apontar horas. Gestor vê margem em tempo real.

## Fase 2 — Alocação + Capacidade (Semanas 11-14)

- Cadastro de pessoas com skills e custo/hora
- Staffing drag-and-drop com % de alocação
- Capacity planning visual
- Bench tracking
- Skills matrix

**Entregável:** Gestor aloca pessoas, vê capacidade, identifica bench e skills disponíveis.

## Fase 3 — IA Copiloto (Semanas 15-18)

- Pipeline de IA com RAG
- Perguntas em linguagem natural sobre dados da plataforma
- Identificação automática de projetos em risco
- Resumo automático de status
- Alertas inteligentes (Slack/email)

**Entregável:** Gestor conversa com o sistema em linguagem natural e recebe alertas preditivos.

## Fase 4 — Clientes + Dashboard (Semanas 19-22)

- Módulo de clientes + contratos
- Dashboard executivo
- Dashboard do consultor
- Relatórios exportáveis

**Entregável:** Plataforma completa com visão de clientes, contratos e dashboards.

---

# 8. Métricas de Sucesso do MVP

## Indicadores de Produto

| Métrica | Target MVP | Meta 6 meses |
|---|---|---|
| **Adoção (DAU/MAU)** | > 60% | > 75% |
| **Horas apontadas na plataforma** vs total | > 80% | > 95% |
| **NPS** | > 40 | > 60 |
| **Tempo para primeira margem** | < 1 semana | < 1 dia |
| **Projetos com margem monitorada** | > 70% | > 90% |

## Indicadores de Negócio

| Métrica | Target |
|---|---|
| **MRR** | US$ 10k (mês 6) |
| **Churn** | < 5% ao mês |
| **LTV** | > US$ 2.000 |
| **CAC** | < US$ 500 |
| **Payback** | < 6 meses |

---

# 9. Resumo Executivo

## O MVP em 1 Parágrafo

Uma plataforma SaaS que **unifica gestão de projetos (Kanban/Scrum), timesheet com margem em tempo real e alocação de pessoas** — tudo integrado nativamente com um copiloto de IA que responde perguntas em linguagem natural. Feito para consultorias de TI de 20-200 pessoas que hoje usam 4-5 ferramentas e não têm visibilidade de margem.

## Os 2 Diferenciais

| # | Diferencial | Por que é único |
|---|---|---|
| 1 | **Triângulo integrado em tempo real** (Projetos + Financeiro + Pessoas no mesmo modelo de dados) | Nenhum concorrente conecta os 3 pilares de forma nativa. Kantata chega perto mas é enterprise. Teamwork/Scoro têm integração frouxa. O MVP calcula margem **a cada hora lançada**. |
| 2 | **Copiloto de IA com dados reais** (RAG sobre o banco da plataforma) | Enquanto concorrentes têm IA genérica (gerar texto, resumir), o MVP responde perguntas como "qual projeto tem pior margem?" com dados **reais e atualizados** e pode **agir** (criar tarefas, ajustar alocações). |

## Por que o MVP Vai Funcionar

1. **Resolve uma dor real**: consultorias médias não têm visibilidade de margem e usam muitas ferramentas
2. **Preço acessível**: target US$ 19/user/mês vs US$ 50+ de Kantata
3. **Curva zero**: qualquer consultor usa em minutos
4. **IA útil**: não é buzzword, responde perguntas reais com dados reais
5. **Mercado ignorado**: 20-200 pessoas é o nicho mais mal servido

---

*Documento baseado na pesquisa de mercado com 19 ferramentas e 10 consultorias globais. Pronto para orientar desenvolvimento, UX e estratégia de go-to-market.*
