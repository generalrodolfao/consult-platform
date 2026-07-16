# Spec-Driven Development (SDD)

## Plataforma de Gestão para Consultorias de TI

**Versão:** 1.0.0  
**Status:** Draft  
**Última atualização:** Julho 2026

---

# Índice

1. [System Overview](#1-system-overview)
2. [Data Models & JSON Schema](#2-data-models--json-schema)
3. [OpenAPI REST Specifications](#3-openapi-rest-specifications)
4. [State Machines](#4-state-machines)
5. [Event Specifications (AsyncAPI)](#5-event-specifications-asyncapi)
6. [Business Rules & Domain Invariants](#6-business-rules--domain-invariants)
7. [Gherkin Acceptance Criteria](#7-gherkin-acceptance-criteria)
8. [Architecture Decision Records (ADRs)](#8-architecture-decision-records-adrs)
9. [Security Specifications](#9-security-specifications)
10. [Performance Specifications](#10-performance-specifications)
11. [Error Handling Specifications](#11-error-handling-specifications)
12. [Glossary](#12-glossary)

---

# 1. System Overview

## 1.1 Purpose

Spec-Driven Development (SDD) document for the Consulting Management Platform — a SaaS system that unifies Project Management (Agile/Kanban), Timesheet with Real-Time Margin, Resource Allocation, and AI Copilot for IT consulting firms (20-200 people).

## 1.2 System Context

```mermaid
C4Context
  Person(consultor, "Consultor", "Team member who logs hours and manages tasks")
  Person(pm, "Project Manager", "Manages sprints, team, and project margins")
  Person(gestor, "Executive / Owner", "Sees consolidated margins and KPIs")

  System_Boundary(platform, "Consulting Platform") {
    System(api, "API Gateway", "REST-first + tRPC")
    System(web, "Web App", "React SPA")
    System(mobile, "Mobile App", "React Native")
    System(copilot, "AI Copilot", "RAG engine")
  }

  System_Ext(jira, "Jira", "Optional import")
  System_Ext(slack, "Slack", "Notifications")
  System_Ext(quickbooks, "QuickBooks", "Accounting sync")

  Rel(consultor, web, "Uses", "HTTPS")
  Rel(consultor, mobile, "Uses", "HTTPS")
  Rel(pm, web, "Manages", "HTTPS")
  Rel(gestor, web, "Monitors", "HTTPS")
  Rel(web, api, "Calls", "REST/tRPC")
  Rel(mobile, api, "Calls", "REST/tRPC")
  Rel(copilot, api, "Reads data", "RAG")
  Rel(api, jira, "Imports from", "REST")
  Rel(api, slack, "Sends to", "Webhook")
```

## 1.3 Bounded Contexts

```mermaid
C4Context
  Boundary(projetos, "Projects Context") {
    System(projeto, "Project Aggregate")
    System(sprint, "Sprint Aggregate")
    System(tarefa, "Task Aggregate")
  }
  Boundary(timesheet, "Timesheet Context") {
    System(apontamento, "Time Entry Aggregate")
    System(aprovacao, "Approval Aggregate")
  }
  Boundary(financeiro, "Financial Context") {
    System(budget, "Budget Aggregate")
    System(margem, "Margin Aggregate")
    System(contrato, "Contract Aggregate")
  }
  Boundary(alocacao, "Allocation Context") {
    System(pessoa, "Person Aggregate")
    System(staffing, "Staffing Aggregate")
    System(skills, "Skills Aggregate")
  }
  Boundary(clientes, "Client Context") {
    System(cliente, "Client Aggregate")
    System(contrato_cliente, "Client Contract Aggregate")
  }
  Boundary(ia, "AI Context") {
    System(copilot, "Copilot Service")
    System(rag, "RAG Engine")
    System(alertas, "Alert Engine")
  }

  Rel(projeto, apontamento, "receives hours")
  Rel(projeto, budget, "has budget")
  Rel(projeto, staffing, "has allocation")
  Rel(tarefa, apontamento, "receives hours")
  Rel(apontamento, margem, "updates margin")
  Rel(budget, margem, "feeds into")
  Rel(pessoa, staffing, "is allocated")
  Rel(contrato, budget, "defines budget")
  Rel(cliente, contrato, "signs")
  Rel(copilot, projeto, "reads")
  Rel(copilot, margem, "reads")
  Rel(copilot, staffing, "reads")
```

## 1.4 Architecture Style

```
Style: Modular Monolith (MVP) → Event-Driven Microservices (V2+)
Patterns: CQRS (where needed), Domain Events, Clean Architecture
REST-first API with optional tRPC for complex queries (see ADR-005 in architecture-review.md)
```

### Layer Structure

```
┌──────────────────────────────────────────────────┐
│               Presentation Layer                  │
│  React SPA │ React Native App │ API Gateway      │
├──────────────────────────────────────────────────┤
│               Application Layer                   │
│  Use Cases │ DTOs │ Validators │ Mappers          │
├──────────────────────────────────────────────────┤
│               Domain Layer                        │
│  Aggregates │ Value Objects │ Domain Events      │
│  Repository Interfaces │ Domain Services         │
├──────────────────────────────────────────────────┤
│               Infrastructure Layer                │
│  PostgreSQL │ Redis │ LLM Client │ Event Bus     │
│  External Integrations │ File Storage             │
└──────────────────────────────────────────────────┘
```

## 1.5 Tech Stack Specification

```
┌────────────┬────────────────────────────────────┐
│ Component  │ Technology                          │
├────────────┼────────────────────────────────────┤
│ Frontend   │ React 19 + TypeScript 5.x          │
│ Mobile     │ React Native 0.76+                  │
│ Styling    │ Tailwind CSS 4 + shadcn/ui          │
│ API        │ Fastify 5.x (REST-first) + tRPC     │
│ Backend    │ Node.js 22 + TypeScript             │
│ ORM        │ Prisma 6.x                          │
│ Database   │ PostgreSQL 16                        │
│ Cache      │ Redis 7.x (Upstash Managed)          │
│ Queue      │ BullMQ + Redis                       │
│ AI         │ LangChain + GPT-4o-mini              │
│ Auth       │ Auth0                                │
│ Infra      │ Railway (PaaS — nixpacks + Docker)              │
│ CI/CD      │ GitHub Actions + Docker             │
│ Monitoring │ OpenTelemetry + Sentry (free tier)   │
└────────────┴────────────────────────────────────┘
```

---

# 2. Data Models & JSON Schema

## 2.1 Projeto (Project)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Projeto",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "nome": { "type": "string", "minLength": 3, "maxLength": 200 },
    "clienteId": { "type": "string", "format": "uuid" },
    "tipo": {
      "type": "string",
      "enum": ["time_materials", "fixed_price", "retainer"],
      "description": "Tipo de contrato do projeto"
    },
    "status": {
      "type": "string",
      "enum": ["planejado", "ativo", "pausado", "concluido", "cancelado"],
      "default": "planejado"
    },
    "budgetHoras": { "type": "number", "minimum": 0 },
    "budgetCusto": { "type": "number", "minimum": 0 },
    "receitaPrevista": { "type": "number", "minimum": 0 },
    "margemTarget": {
      "type": "number",
      "minimum": 0,
      "maximum": 100,
      "description": "Margem alvo em percentual"
    },
    "dataInicio": { "type": "string", "format": "date" },
    "dataFim": { "type": "string", "format": "date" },
    "criadoEm": { "type": "string", "format": "date-time" },
    "atualizadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["nome", "tipo", "dataInicio"],
  "allOf": [
    {
      "if": { "properties": { "tipo": { "const": "fixed_price" } } },
      "then": {
        "required": ["receitaPrevista"],
        "properties": {
          "budgetHoras": { "minimum": 1 }
        }
      }
    }
  ]
}
```

## 2.2 Tarefa (Task)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Tarefa",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "projetoId": { "type": "string", "format": "uuid" },
    "sprintId": { "type": "string", "format": "uuid" },
    "tipo": {
      "type": "string",
      "enum": ["epic", "story", "task", "bug", "subtask"]
    },
    "parentId": {
      "type": "string",
      "format": "uuid",
      "description": "ID da tarefa pai (para subtask → task, task → story, story → epic)"
    },
    "titulo": { "type": "string", "minLength": 1, "maxLength": 500 },
    "descricao": { "type": "string", "maxLength": 10000 },
    "responsavelId": { "type": "string", "format": "uuid" },
    "status": {
      "type": "string",
      "enum": ["backlog", "a_fazer", "em_andamento", "em_revisao", "concluido", "cancelado"],
      "default": "backlog"
    },
    "prioridade": {
      "type": "string",
      "enum": ["baixa", "media", "alta", "critica"],
      "default": "media"
    },
    "storyPoints": { "type": "number", "minimum": 0, "maximum": 100 },
    "horasEstimadas": { "type": "number", "minimum": 0 },
    "horasReais": {
      "type": "number",
      "readOnly": true,
      "description": "Calculado via SUM de apontamentos"
    },
    "labels": {
      "type": "array",
      "items": { "type": "string", "maxLength": 50 }
    },
    "dataVencimento": { "type": "string", "format": "date" },
    "ordem": { "type": "integer", "description": "Posição no board/backlog" },
    "criadoEm": { "type": "string", "format": "date-time" },
    "atualizadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["projetoId", "tipo", "titulo"],
  "if": {
    "properties": { "tipo": { "enum": ["subtask"] } }
  },
  "then": {
    "required": ["parentId"]
  }
}
```

## 2.3 Sprint

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Sprint",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "projetoId": { "type": "string", "format": "uuid" },
    "nome": { "type": "string", "minLength": 1, "maxLength": 100 },
    "objetivo": { "type": "string", "maxLength": 1000 },
    "dataInicio": { "type": "string", "format": "date" },
    "dataFim": { "type": "string", "format": "date" },
    "status": {
      "type": "string",
      "enum": ["planejada", "ativa", "concluida", "cancelada"],
      "default": "planejada"
    },
    "totalStoryPoints": { "type": "number", "minimum": 0 },
    "concluidoStoryPoints": { "type": "number", "minimum": 0 },
    "horasPlanejadas": { "type": "number", "minimum": 0 },
    "horasReais": { "type": "number", "minimum": 0 },
    "velocity": { "type": "number", "description": "Média de SP entregues nas últimas 3 sprints" },
    "criadoEm": { "type": "string", "format": "date-time" },
    "atualizadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["projetoId", "nome", "dataInicio", "dataFim"]
}
```

## 2.4 Apontamento (Time Entry)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Apontamento",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "pessoaId": { "type": "string", "format": "uuid" },
    "projetoId": { "type": "string", "format": "uuid" },
    "tarefaId": { "type": "string", "format": "uuid" },
    "data": { "type": "string", "format": "date" },
    "horas": {
      "type": "number",
      "minimum": 0.25,
      "maximum": 24,
      "multipleOf": 0.25
    },
    "tipo": {
      "type": "string",
      "enum": ["faturavel", "nao_faturavel"],
      "description": "Classificação da hora"
    },
    "descricao": { "type": "string", "maxLength": 1000 },
    "status": {
      "type": "string",
      "enum": ["pendente", "aprovado", "rejeitado"],
      "default": "pendente"
    },
    "aprovadoPor": { "type": "string", "format": "uuid" },
    "dataAprovacao": { "type": "string", "format": "date-time" },
    "criadoEm": { "type": "string", "format": "date-time" },
    "atualizadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["pessoaId", "projetoId", "data", "horas", "tipo"],
  "constraints": [
    {
      "description": "Horas não podem ultrapassar 24h por pessoa/dia",
      "check": "SUM(horas) WHERE pessoaId = $pessoaId AND data = $data <= 24"
    },
    {
      "description": "Horas não podem ser futuras",
      "check": "data <= CURRENT_DATE"
    }
  ]
}
```

## 2.5 Pessoa (Person)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Pessoa",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "nome": { "type": "string", "minLength": 3, "maxLength": 200 },
    "email": { "type": "string", "format": "email" },
    "senioridade": {
      "type": "string",
      "enum": ["junior", "pleno", "senior", "lead", "principal"]
    },
    "custoHora": {
      "type": "number",
      "minimum": 0,
      "description": "Custo interno por hora (rate)"
    },
    "skills": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "nome": { "type": "string" },
          "categoria": { "type": "string", "enum": ["frontend", "backend", "devops", "data", "design", "gestao", "qa"] },
          "nivel": { "type": "string", "enum": ["basico", "intermediario", "avancado", "expert"] }
        },
        "required": ["nome", "nivel"]
      }
    },
    "horasDisponiveisSemana": { "type": "number", "default": 40, "minimum": 0 },
    "ferias": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "dataInicio": { "type": "string", "format": "date" },
          "dataFim": { "type": "string", "format": "date" }
        },
        "required": ["dataInicio", "dataFim"]
      }
    },
    "ativo": { "type": "boolean", "default": true },
    "criadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["nome", "email", "senioridade", "custoHora"]
}
```

## 2.6 Alocacao (Allocation)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Alocacao",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "pessoaId": { "type": "string", "format": "uuid" },
    "projetoId": { "type": "string", "format": "uuid" },
    "dataInicio": { "type": "string", "format": "date" },
    "dataFim": { "type": "string", "format": "date" },
    "percentualAlocacao": {
      "type": "number",
      "minimum": 0.1,
      "maximum": 1.0,
      "multipleOf": 0.05
    },
    "tipo": {
      "type": "string",
      "enum": ["hard", "soft"],
      "description": "Hard: compromisso firme. Soft: planejado."
    },
    "custoImpacto": {
      "type": "number",
      "readOnly": true,
      "description": "custoHora × horasPeríodo × percentual — calculado automaticamente"
    },
    "criadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["pessoaId", "projetoId", "dataInicio", "dataFim", "percentualAlocacao"]
}
```

## 2.7 Contrato (Contract)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Contrato",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "clienteId": { "type": "string", "format": "uuid" },
    "tipo": {
      "type": "string",
      "enum": ["time_materials", "fixed_price", "retainer"]
    },
    "valorTotal": { "type": "number", "minimum": 0 },
    "taxaHoraria": { "type": "number", "minimum": 0 },
    "horasContratadas": { "type": "number", "minimum": 0 },
    "dataInicio": { "type": "string", "format": "date" },
    "dataFim": { "type": "string", "format": "date" },
    "status": {
      "type": "string",
      "enum": ["rascunho", "ativo", "encerrado", "cancelado"],
      "default": "rascunho"
    },
    "milestones": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "descricao": { "type": "string" },
          "valor": { "type": "number" },
          "data": { "type": "string", "format": "date" },
          "status": { "type": "string", "enum": ["pendente", "atingido", "faturado"] }
        },
        "required": ["descricao", "valor", "data"]
      }
    },
    "criadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["clienteId", "tipo", "dataInicio"],
  "allOf": [
    {
      "if": { "properties": { "tipo": { "const": "fixed_price" } } },
      "then": { "required": ["valorTotal"] }
    },
    {
      "if": { "properties": { "tipo": { "const": "time_materials" } } },
      "then": { "required": ["taxaHoraria"] }
    }
  ]
}
```

## 2.8 MargemSnapshot (Margin Snapshot)

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "MargemSnapshot",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "projetoId": { "type": "string", "format": "uuid" },
    "data": { "type": "string", "format": "date" },
    "receitaReconhecida": { "type": "number", "description": "Receita realizada até a data" },
    "custoReal": { "type": "number", "description": "Custo real (horas × rates)" },
    "margemPercentual": {
      "type": "number",
      "description": "((receitaReconhecida - custoReal) / receitaReconhecida) × 100"
    },
    "status": {
      "type": "string",
      "enum": ["verde", "amarelo", "vermelho"],
      "description": "Verde: >= target | Amarelo: entre 50% e 99% do target | Vermelho: < 50% do target"
    },
    "totalHorasFaturaveis": { "type": "number" },
    "totalHorasNaoFaturaveis": { "type": "number" },
    "criadoEm": { "type": "string", "format": "date-time" }
  },
  "required": ["projetoId", "data", "receitaReconhecida", "custoReal", "margemPercentual"]
}
```

---

# 3. OpenAPI REST Specifications

## 3.1 API Design Principles

```
Base URL: https://api.consultplatform.com/v1
Protocol: HTTPS only
Format:   JSON (application/json)
Auth:     Bearer JWT
Pagination: Cursor-based (cursor + limit)
Idempotency: Idempotency-Key header for creates
Rate Limit: 1000 req/min per tenant
Versioning: URL path (v1, v2)
```

## 3.2 OpenAPI 3.0 Specification

```yaml
openapi: "3.0.3"
info:
  title: "Consulting Platform API"
  version: "1.0.0"
  description: "REST API for the Consulting Management Platform"

servers:
  - url: https://api.consultplatform.com/v1
  - url: https://staging.api.consultplatform.com/v1

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  parameters:
    TenantId:
      name: X-Tenant-Id
      in: header
      required: true
      schema:
        type: string
        format: uuid

    Cursor:
      name: cursor
      in: query
      schema:
        type: string
      description: "Cursor for pagination"

    Limit:
      name: limit
      in: query
      schema:
        type: integer
        default: 20
        maximum: 100
      description: "Items per page"

  schemas:
    Error:
      type: object
      properties:
        code:
          type: string
          example: "MARGEM_ABAIXO_TARGET"
        message:
          type: string
        details:
          type: object
        requestId:
          type: string
          format: uuid

    ValidationError:
      allOf:
        - $ref: "#/components/schemas/Error"
        - type: object
          properties:
            fields:
              type: array
              items:
                type: object
                properties:
                  field:
                    type: string
                  message:
                    type: string

paths:
  # ==========================================
  # PROJECTS
  # ==========================================
  /projects:
    post:
      summary: "Create a new project"
      tags: [Projects]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Projeto"
      responses:
        "201":
          description: "Project created"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Projeto"
        "400":
          description: "Validation error"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ValidationError"
        "422":
          description: "Business rule violation"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Error"

    get:
      summary: "List projects"
      tags: [Projects]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - $ref: "#/components/parameters/Cursor"
        - $ref: "#/components/parameters/Limit"
        - name: status
          in: query
          schema:
            type: string
            enum: [planejado, ativo, pausado, concluido, cancelado]
        - name: clienteId
          in: query
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: "List of projects"
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: "#/components/schemas/Projeto"
                  nextCursor:
                    type: string
                  total:
                    type: integer

  /projects/{projectId}:
    get:
      summary: "Get project details with current margin"
      tags: [Projects]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      responses:
        "200":
          description: "Project with margin"
          content:
            application/json:
              schema:
                allOf:
                  - $ref: "#/components/schemas/Projeto"
                  - type: object
                    properties:
                      margemAtual:
                        type: number
                        description: "Margem atual em percentual"
                      margemStatus:
                        type: string
                        enum: [verde, amarelo, vermelho]
                      totalHorasFaturaveis:
                        type: number
                      totalHorasNaoFaturaveis:
                        type: number

    patch:
      summary: "Update project"
      tags: [Projects]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                nome: { type: string }
                status: { type: string, enum: [planejado, ativo, pausado, concluido, cancelado] }
                margemTarget: { type: number }
      responses:
        "200":
          description: "Updated project"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Projeto"

  # ==========================================
  # TASKS
  # ==========================================
  /projects/{projectId}/tasks:
    post:
      summary: "Create a task"
      tags: [Tasks]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema:
            type: string
            format: uuid
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Tarefa"
      responses:
        "201":
          description: "Task created"

    get:
      summary: "List tasks with optional filters"
      tags: [Tasks]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: sprintId
          in: query
          schema: { type: string, format: uuid }
        - name: status
          in: query
          schema: { type: string }
        - name: responsavelId
          in: query
          schema: { type: string, format: uuid }
        - $ref: "#/components/parameters/Cursor"
        - $ref: "#/components/parameters/Limit"
      responses:
        "200":
          description: "Tasks list"
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: "#/components/schemas/Tarefa"
                  nextCursor: { type: string }

  /projects/{projectId}/tasks/{taskId}:
    patch:
      summary: "Update task (status, assignee, etc)"
      tags: [Tasks]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: taskId
          in: path
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                status: { type: string, enum: [backlog, a_fazer, em_andamento, em_revisao, concluido, cancelado] }
                responsavelId: { type: string, format: uuid }
                storyPoints: { type: number }
                prioridade: { type: string, enum: [baixa, media, alta, critica] }
      responses:
        "200":
          description: "Task updated"

  # ==========================================
  # SPRINTS
  # ==========================================
  /projects/{projectId}/sprints:
    post:
      summary: "Create a sprint"
      tags: [Sprints]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Sprint"
      responses:
        "201":
          description: "Sprint created"

    get:
      summary: "List sprints"
      tags: [Sprints]
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Sprints list"

  /projects/{projectId}/sprints/{sprintId}/start:
    post:
      summary: "Start a sprint (moves from planned to active)"
      tags: [Sprints]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: sprintId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Sprint started"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Sprint"

  /projects/{projectId}/sprints/{sprintId}/complete:
    post:
      summary: "Complete a sprint"
      tags: [Sprints]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
        - name: sprintId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Sprint completed. Unfinished tasks return to backlog."

  # ==========================================
  # TIME ENTRIES
  # ==========================================
  /time-entries:
    post:
      summary: "Log time entry"
      tags: [TimeEntries]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Apontamento"
      responses:
        "201":
          description: "Time entry created. Margin updated automatically."
          headers:
                X-Margin-Impact:
                  schema:
                    type: string
                  description: "Nova margem do projeto após este apontamento"

  /time-entries/batch:
    post:
      summary: "Batch create time entries (weekly timesheet)"
      tags: [TimeEntries]
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: array
              items:
                $ref: "#/components/schemas/Apontamento"
              minItems: 1
              maxItems: 35
      responses:
        "201":
          description: "All entries created"

  /time-entries/pending-approval:
    get:
      summary: "List time entries awaiting approval"
      tags: [TimeEntries]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: equipeId
          in: query
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Pending entries"

  /time-entries/{entryId}/approve:
    post:
      summary: "Approve a time entry"
      tags: [TimeEntries]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: entryId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Entry approved"

  /time-entries/{entryId}/reject:
    post:
      summary: "Reject a time entry"
      tags: [TimeEntries]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: entryId
          in: path
          required: true
          schema: { type: string, format: uuid }
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                motivo:
                  type: string
                  maxLength: 500
      responses:
        "200":
          description: "Entry rejected"

  # ==========================================
  # ALLOCATIONS
  # ==========================================
  /allocations:
    post:
      summary: "Allocate person to project"
      tags: [Allocations]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Alocacao"
      responses:
        "201":
          description: "Allocation created. Project cost updated."
          headers:
            X-Cost-Impact:
              schema:
                type: string
              description: "Impacto no custo do projeto desta alocação"

    get:
      summary: "List allocations"
      tags: [Allocations]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: query
          schema: { type: string, format: uuid }
        - name: pessoaId
          in: query
          schema: { type: string, format: uuid }
        - name: data
          in: query
          schema: { type: string, format: date }
      responses:
        "200":
          description: "Allocations list"

  # ==========================================
  # PEOPLE
  # ==========================================
  /people:
    post:
      summary: "Create a person"
      tags: [People]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/Pessoa"
      responses:
        "201":
          description: "Person created"

    get:
      summary: "List people with availability"
      tags: [People]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: skill
          in: query
          schema: { type: string }
        - name: senioridade
          in: query
          schema: { type: string, enum: [junior, pleno, senior, lead, principal] }
        - name: disponivel
          in: query
          schema: { type: boolean }
          description: "Filter by current availability"
      responses:
        "200":
          description: "People list"
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      allOf:
                        - $ref: "#/components/schemas/Pessoa"
                        - type: object
                          properties:
                            disponibilidadeAtual:
                              type: number
                              description: "Percentual disponível (0-100)"

  # ==========================================
  # CLIENTS
  # ==========================================
  /clients:
    post:
      summary: "Create client"
      tags: [Clients]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      responses:
        "201": {}

    get:
      summary: "List clients"
      tags: [Clients]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      responses:
        "200":
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Cliente"

  /clients/{clientId}/consolidated:
    get:
      summary: "Get client consolidated view (all projects, hours, margins)"
      tags: [Clients]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: clientId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          description: "Client consolidated data"
          content:
            application/json:
              schema:
                type: object
                properties:
                  cliente:
                    $ref: "#/components/schemas/Cliente"
                  totalProjetos: { type: integer }
                  totalHorasFaturaveis: { type: number }
                  totalHorasNaoFaturaveis: { type: number }
                  receitaTotal: { type: number }
                  margemMedia: { type: number }
                  projetos:
                    type: array
                    items:
                      $ref: "#/components/schemas/Projeto"

  # ==========================================
  # DASHBOARD
  # ==========================================
  /dashboard/executive:
    get:
      summary: "Executive dashboard with KPIs"
      tags: [Dashboard]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  margemConsolidada: { type: number }
                  utilizationMedia: { type: number }
                  projetosEmRisco: { type: integer }
                  projetosAtivos: { type: integer }
                  receitaMes: { type: number }
                  custoMes: { type: number }
                  horasFaturaveisMes: { type: number }
                  horasNaoFaturaveisMes: { type: number }
                  benchAtual: { type: integer }

  /dashboard/project/{projectId}:
    get:
      summary: "Project dashboard with charts"
      tags: [Dashboard]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  burndown:
                    type: array
                    items:
                      type: object
                      properties:
                        data: { type: string, format: date }
                        remaining: { type: number }
                        ideal: { type: number }
                  margemHistorico:
                    type: array
                    items:
                      $ref: "#/components/schemas/MargemSnapshot"
                  horasPorPessoa:
                    type: array
                    items:
                      type: object
                      properties:
                        pessoa: { type: string }
                        horas: { type: number }

  # ==========================================
  # AI COPILOT
  # ==========================================
  /copilot/ask:
    post:
      summary: "Ask a natural language question"
      tags: [Copilot]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [pergunta]
              properties:
                pergunta:
                  type: string
                  example: "Qual projeto está com pior margem este mês?"
                  maxLength: 500
      responses:
        "200":
          description: "AI response"
          content:
            application/json:
              schema:
                type: object
                properties:
                  resposta:
                    type: string
                    example: "O projeto 'App Mobile XPTO' está com margem de 12%, 23% abaixo do target de 35%."
                  dados:
                    type: array
                    description: "Dados usados para gerar a resposta"
                  fontes:
                    type: array
                    items:
                      type: string

  /copilot/summary/project/{projectId}:
    get:
      summary: "Generate AI summary of a project"
      tags: [Copilot]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
        - name: projectId
          in: path
          required: true
          schema: { type: string, format: uuid }
      responses:
        "200":
          content:
            application/json:
              schema:
                type: object
                properties:
                  summary:
                    type: string
                  riscos:
                    type: array
                    items:
                      type: string
                  recomendacoes:
                    type: array
                    items:
                      type: string

  /copilot/risks:
    get:
      summary: "List all projects at risk (AI-powered)"
      tags: [Copilot]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      responses:
        "200":
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    projectId: { type: string, format: uuid }
                    projectName: { type: string }
                    risco: { type: string, enum: ["alto", "medio", "baixo"] }
                    motivo: { type: string }
                    margemAtual: { type: number }
                    recomendacao: { type: string }

  # ==========================================
  # INTEGRATIONS
  # ==========================================
  /integrations/slack/webhook:
    post:
      summary: "Receive Slack command (create task)"
      tags: [Integrations]
      security:
        - BearerAuth: []
      requestBody:
        content:
          application/json:
            schema:
              type: object
      responses:
        "200": {}

  /import/jira:
    post:
      summary: "Import projects/issues from Jira"
      tags: [Integrations]
      security:
        - BearerAuth: []
      parameters:
        - $ref: "#/components/parameters/TenantId"
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                jiraUrl: { type: string, format: uri }
                apiToken: { type: string }
                projectKeys:
                  type: array
                  items: { type: string }
      responses:
        "202":
          description: "Import started"
          content:
            application/json:
              schema:
                type: object
                properties:
                  importId: { type: string, format: uuid }
                  status: { type: string, enum: ["processing"] }
```

## 3.3 GraphQL / tRPC Schema (Core Types)

> **Nota:** GraphQL é usado **apenas** para queries complexas de dashboard/relatórios.
> O padrão da API é REST (Fastify). Para comunicação frontend-backend com tipos
> compartilhados, prefira **tRPC** — que elimina a necessidade de schema GraphQL
> separado e usa os tipos TypeScript/Zod diretamente.
>
> Veja ADR-005 em `architecture-review.md` para a justificativa completa.

```graphql
# Root Query (GraphQL — apenas para dashboards complexos)
type Query {
  # Projects
  project(id: ID!): Project
  projects(filter: ProjectFilter, cursor: String, limit: Int): ProjectConnection

  # Tasks
  task(id: ID!): Task
  tasks(projectId: ID!, filter: TaskFilter, cursor: String, limit: Int): TaskConnection

  # Sprints
  sprint(id: ID!): Sprint
  sprints(projectId: ID!): [Sprint!]!

  # Time Entries
  timeEntry(id: ID!): TimeEntry
  timeEntries(
    projectId: ID, pessoaId: ID,
    dataInicio: Date, dataFim: Date,
    status: TimeEntryStatus,
    cursor: String, limit: Int
  ): TimeEntryConnection
  pendingApprovalTimeEntries(equipeId: ID): [TimeEntry!]!

  # People
  person(id: ID!): Person
  people(filter: PersonFilter): [Person!]!

  # Allocations
  allocation(id: ID!): Allocation
  allocations(projectId: ID, pessoaId: ID, data: Date): [Allocation!]!

  # Clients
  client(id: ID!): Client
  clients: [Client!]!
  consolidatedClient(clientId: ID!): ConsolidatedClient

  # Dashboard
  executiveDashboard: ExecutiveDashboard!
  projectDashboard(projectId: ID!): ProjectDashboard!

  # AI Copilot
  copilotAsk(question: String!): CopilotResponse!
  copilotProjectSummary(projectId: ID!): ProjectSummary!
  copilotRisks: [ProjectRisk!]!
}

type Mutation {
  # Projects
  createProject(input: CreateProjectInput!): Project!
  updateProject(id: ID!, input: UpdateProjectInput!): Project!
  deleteProject(id: ID!): Boolean!

  # Tasks
  createTask(input: CreateTaskInput!): Task!
  updateTask(id: ID!, input: UpdateTaskInput!): Task!
  deleteTask(id: ID!): Boolean!
  reorderTask(id: ID!, posicao: Int!, colunaStatus: String!): Task!

  # Sprints
  createSprint(input: CreateSprintInput!): Sprint!
  startSprint(id: ID!): Sprint!
  completeSprint(id: ID!): Sprint!

  # Time Entries
  createTimeEntry(input: CreateTimeEntryInput!): TimeEntry!
  batchCreateTimeEntries(input: [CreateTimeEntryInput!]!): [TimeEntry!]!
  approveTimeEntry(id: ID!): TimeEntry!
  rejectTimeEntry(id: ID!, motivo: String): TimeEntry!

  # People
  createPerson(input: CreatePersonInput!): Person!
  updatePerson(id: ID!, input: UpdatePersonInput!): Person!

  # Allocations
  createAllocation(input: CreateAllocationInput!): Allocation!
  removeAllocation(id: ID!): Boolean!

  # Clients
  createClient(input: CreateClientInput!): Client!
  updateClient(id: ID!, input: UpdateClientInput!): Client!
}

# Types
type Project {
  id: ID!
  nome: String!
  cliente: Client!
  tipo: ProjectType!
  status: ProjectStatus!
  budgetHoras: Float
  budgetCusto: Float
  receitaPrevista: Float
  margemTarget: Float!
  margemAtual: Float!
  margemStatus: MarginStatus!
  totalHorasFaturaveis: Float!
  totalHorasNaoFaturaveis: Float!
  dataInicio: Date!
  dataFim: Date
  sprints: [Sprint!]!
  tasks(filter: TaskFilter): [Task!]!
  allocations: [Allocation!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Task {
  id: ID!
  project: Project!
  sprint: Sprint
  tipo: TaskType!
  parent: Task
  subtasks: [Task!]!
  titulo: String!
  descricao: String
  responsavel: Person
  status: TaskStatus!
  prioridade: Priority!
  storyPoints: Float
  horasEstimadas: Float
  horasReais: Float!
  labels: [String!]!
  dataVencimento: Date
  ordem: Int!
  comments: [Comment!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Sprint {
  id: ID!
  project: Project!
  nome: String!
  objetivo: String
  dataInicio: Date!
  dataFim: Date!
  status: SprintStatus!
  totalStoryPoints: Float!
  concluidoStoryPoints: Float!
  horasPlanejadas: Float
  horasReais: Float!
  velocity: Float!
  tasks: [Task!]!
  burndown: [BurndownPoint!]!
}

type TimeEntry {
  id: ID!
  person: Person!
  project: Project!
  task: Task
  data: Date!
  horas: Float!
  tipo: TimeEntryType!
  descricao: String
  status: TimeEntryStatus!
  approvedBy: Person
  approvedAt: DateTime
  createdAt: DateTime!
}

type Person {
  id: ID!
  nome: String!
  email: String!
  senioridade: Senioridade!
  custoHora: Float!
  skills: [Skill!]!
  horasDisponiveisSemana: Float!
  disponibilidadeAtual: Float!
  ferias: [Ferias!]!
  allocations: [Allocation!]!
  timeEntries(filter: TimeEntryFilter): [TimeEntry!]!
  ativo: Boolean!
}

type Allocation {
  id: ID!
  person: Person!
  project: Project!
  dataInicio: Date!
  dataFim: Date!
  percentualAlocacao: Float!
  tipo: AllocationType!
  custoImpacto: Float!
}

type Client {
  id: ID!
  nome: String!
  contato: String
  segmento: String
  contracts: [Contract!]!
  projects: [Project!]!
}

type Contract {
  id: ID!
  client: Client!
  tipo: ContractType!
  valorTotal: Float
  taxaHoraria: Float
  horasContratadas: Float
  dataInicio: Date!
  dataFim: Date!
  status: ContractStatus!
  milestones: [Milestone!]!
}

# Enums
enum ProjectType { TIME_MATERIALS FIXED_PRICE RETAINER }
enum ProjectStatus { PLANEJADO ATIVO PAUSADO CONCLUIDO CANCELADO }
enum TaskType { EPIC STORY TASK BUG SUBTASK }
enum TaskStatus { BACKLOG A_FAZER EM_ANDAMENTO EM_REVISAO CONCLUIDO CANCELADO }
enum Priority { BAIXA MEDIA ALTA CRITICA }
enum SprintStatus { PLANEJADA ATIVA CONCLUIDA CANCELADA }
enum TimeEntryType { FATURAVEL NAO_FATURAVEL }
enum TimeEntryStatus { PENDENTE APROVADO REJEITADO }
enum Senioridade { JUNIOR PLENO SENIOR LEAD PRINCIPAL }
enum MarginStatus { VERDE AMARELO VERMELHO }
enum AllocationType { HARD SOFT }
enum ContractType { TIME_MATERIALS FIXED_PRICE RETAINER }
enum ContractStatus { RASCUNHO ATIVO ENCERRADO CANCELADO }
```

---

# 4. State Machines

## 4.1 Projeto State Machine

```mermaid
stateDiagram-v2
    [*] --> Planejado
    Planejado --> Ativo: iniciar
    Ativo --> Pausado: pausar
    Pausado --> Ativo: retomar
    Ativo --> Concluido: concluir
    Ativo --> Cancelado: cancelar
    Pausado --> Cancelado: cancelar
    Planejado --> Cancelado: cancelar
    Concluido --> [*]
    Cancelado --> [*]

    note right of Ativo
        Regras:
        - Só inicia se tiver ao menos
          1 pessoa alocada
        - Margem target deve estar definida
    end note
```

**State Transitions:**

| From | To | Trigger | Pre-conditions | Post-actions |
|---|---|---|---|---|
| Planejado | Ativo | iniciar | Alocacao > 0, MargemTarget definido | Cria margemSnapshot inicial |
| Ativo | Pausado | pausar | Nenhuma sprint ativa | Congela apontamentos |
| Pausado | Ativo | retomar | - | Reabre apontamentos |
| Ativo | Concluido | concluir | Todas tarefas concluídas | Gera margemSnapshot final |
| Ativo | Cancelado | cancelar | - | Cancela tarefas pendentes |
| Pausado | Cancelado | cancelar | - | Cancela tarefas pendentes |
| Planejado | Cancelado | cancelar | - | - |

## 4.2 Tarefa State Machine

```mermaid
stateDiagram-v2
    [*] --> Backlog
    Backlog --> A_Fazer: priorizar
    A_Fazer --> Em_Andamento: iniciar
    Em_Andamento --> Em_Revisao: solicitar_revisao
    Em_Revisao --> Em_Andamento: reprovar
    Em_Revisao --> Concluido: aprovar
    Em_Andamento --> Concluido: concluir_direto
    Em_Andamento --> A_Fazer: devolver
    Concluido --> [*]
    Backlog --> Cancelado: cancelar
    A_Fazer --> Cancelado: cancelar
    Em_Andamento --> Cancelado: cancelar

    note right of Em_Andamento
        HorasReais é calculada como
        SUM de apontamentos vinculados
        à tarefa
    end note
```

## 4.3 Sprint State Machine

```mermaid
stateDiagram-v2
    [*] --> Planejada
    Planejada --> Ativa: iniciar
    Ativa --> Concluida: concluir
    Ativa --> Cancelada: cancelar

    note right of Ativa
        Regras:
        - Só pode iniciar se projeto
          estiver "Ativo"
        - Tasks não concluídas voltam
          ao backlog
        - Ao concluir, atualiza velocity
    end note
```

**Post-Actions on Sprint Complete:**
- Tasks não concluídas → status `backlog`
- Calcula velocity (SP entregues / sprint)
- Atualiza `concluidoStoryPoints`
- Gera burndown final

## 4.4 Apontamento State Machine

```mermaid
stateDiagram-v2
    [*] --> Pendente
    Pendente --> Aprovado: aprovar
    Pendente --> Rejeitado: rejeitar
    Aprovado --> Rejeitado: rejeitar
    Rejeitado --> Pendente: reenviar
    Aprovado --> [*]
    Rejeitado --> [*]

    note right of Aprovado
        Ao aprovar:
        - Atualiza MargemSnapshot do
          projeto em tempo real
        - Se margem < target, cria
          evento MargemBaixa

        Ao rejeitar:
        - Remove horas do custo
        - Recalcula margem
    end note
```

---

# 5. Event Specifications (AsyncAPI)

## 5.1 Domain Events

```yaml
asyncapi: "2.6.0"
info:
  title: "Consulting Platform Domain Events"
  version: "1.0.0"

channels:
  project.started:
    publish:
      message:
        $ref: "#/components/messages/ProjectStarted"

  project.completed:
    publish:
      message:
        $ref: "#/components/messages/ProjectCompleted"

  project.margin_changed:
    publish:
      message:
        $ref: "#/components/messages/MarginChanged"

  project.margin_below_target:
    publish:
      message:
        $ref: "#/components/messages/MarginBelowTarget"

  task.created:
    publish:
      message:
        $ref: "#/components/messages/TaskCreated"

  task.status_changed:
    publish:
      message:
        $ref: "#/components/messages/TaskStatusChanged"

  sprint.started:
    publish:
      message:
        $ref: "#/components/messages/SprintStarted"

  sprint.completed:
    publish:
      message:
        $ref: "#/components/messages/SprintCompleted"

  time_entry.created:
    publish:
      message:
        $ref: "#/components/messages/TimeEntryCreated"

  time_entry.approved:
    publish:
      message:
        $ref: "#/components/messages/TimeEntryApproved"

  allocation.created:
    publish:
      message:
        $ref: "#/components/messages/AllocationCreated"

  allocation.removed:
    publish:
      message:
        $ref: "#/components/messages/AllocationRemoved"

  person.availability_changed:
    publish:
      message:
        $ref: "#/components/messages/PersonAvailabilityChanged"

  risk.detected:
    publish:
      message:
        $ref: "#/components/messages/RiskDetected"

components:
  messages:
    ProjectStarted:
      description: "A project has been activated"
      payload:
        type: object
        properties:
          eventId:
            type: string
            format: uuid
          eventType:
            type: string
            const: "project.started"
          timestamp:
            type: string
            format: date-time
          data:
            type: object
            properties:
              projectId:
                type: string
                format: uuid
              projectName: { type: string }
              clientId:
                type: string
                format: uuid
              margemTarget: { type: number }
            required: [projectId, projectName, clientId]
        required: [eventId, eventType, timestamp, data]

    MarginChanged:
      description: "Project margin has changed (triggered by time entry approval)"
      payload:
        type: object
        properties:
          eventId:
            type: string
            format: uuid
          eventType:
            type: string
            const: "project.margin_changed"
          timestamp:
            type: string
            format: date-time
          data:
            type: object
            properties:
              projectId:
                type: string
                format: uuid
              previousMargin: { type: number }
              newMargin: { type: number }
              margemTarget: { type: number }
              status:
                type: string
                enum: [verde, amarelo, vermelho]
            required: [projectId, previousMargin, newMargin, margemTarget, status]
        required: [eventId, eventType, timestamp, data]

    MarginBelowTarget:
      description: "Project margin dropped below target threshold"
      payload:
        type: object
        properties:
          eventId:
            type: string
            format: uuid
          eventType:
            type: string
            const: "project.margin_below_target"
          timestamp:
            type: string
            format: date-time
          severity:
            type: string
            enum: ["warning", "critical"]
          data:
            type: object
            properties:
              projectId:
                type: string
                format: uuid
              projectName: { type: string }
              margemAtual: { type: number }
              margemTarget: { type: number }
              gap: { type: number }
              totalHorasNaoFaturaveis: { type: number }
              recomendacao:
                type: string
            required: [projectId, projectName, margemAtual, margemTarget, gap]
        required: [eventId, eventType, timestamp, data]

    TimeEntryCreated:
      description: "A time entry has been logged"
      payload:
        type: object
        properties:
          eventId:
            type: string
            format: uuid
          eventType:
            type: string
            const: "time_entry.created"
          timestamp:
            type: string
            format: date-time
          data:
            type: object
            properties:
              entryId:
                type: string
                format: uuid
              personId:
                type: string
                format: uuid
              projectId:
                type: string
                format: uuid
              taskId:
                type: string
                format: uuid
              horas: { type: number }
              tipo:
                type: string
                enum: [faturavel, nao_faturavel]
              data: { type: string, format: date }
            required: [entryId, personId, projectId, horas, tipo, data]
        required: [eventId, eventType, timestamp, data]

    RiskDetected:
      description: "AI has detected a project risk"
      payload:
        type: object
        properties:
          eventId:
            type: string
            format: uuid
          eventType:
            type: string
            const: "risk.detected"
          timestamp:
            type: string
            format: date-time
          data:
            type: object
            properties:
              projectId:
                type: string
                format: uuid
              riskType:
                type: string
                enum: [
                  margin_below_target,
                  budget_overrun,
                  scheduling_conflict,
                  low_utilization,
                  sprint_velocity_drop,
                  resource_bottleneck
                ]
              severity:
                type: string
                enum: ["low", "medium", "high", "critical"]
              description: { type: string }
              recommendation: { type: string }
              metrics:
                type: object
                properties:
                  currentValue: { type: number }
                  threshold: { type: number }
                  trend: { type: string, enum: ["improving", "stable", "worsening"] }
            required: [projectId, riskType, severity, description]
        required: [eventId, eventType, timestamp, data]
```

## 5.2 Event Handlers Matrix

| Event | Handler | Action |
|---|---|---|
| `time_entry.created` | MarginRecalculator | Recalcula margem do projeto |
| `time_entry.approved` | MarginSnapshotUpdater | Atualiza snapshot + verifica alertas |
| `margin_below_target` | AlertDispatcher | Notifica PM via Slack/email/in-app |
| `sprint.completed` | VelocityCalculator | Atualiza velocity do time |
| `allocation.created` | CostProjector | Atualiza custo projetado do projeto |
| `person.availability_changed` | BenchUpdater | Atualiza bench e disponibilidade |
| `risk.detected` | AICopilotNotifier | Adiciona ao dashboard de riscos |

---

# 6. Business Rules & Domain Invariants

## 6.1 Domain Invariants

### Projeto
```
INV-001: Projeto ativo deve ter ao menos 1 pessoa alocada
INV-002: Projeto fixed_price deve ter receitaPrevista > 0
INV-003: Projeto time_materials deve ter taxaHoraria no contrato
INV-004: dataFim >= dataInicio
INV-005: margemTarget entre 0 e 100
```

### Sprint
```
INV-006: Sprint não pode se sobrepor a outra sprint ativa no mesmo projeto
INV-007: Sprint só ativa se projeto estiver "ativo"
INV-008: dataFim > dataInicio
INV-009: Sprint ativa não pode ser deletada
INV-010: Ao completar sprint, tasks não concluídas vão para backlog
```

### Tarefa
```
INV-011: Subtask deve ter parentId de uma Task
INV-012: Task deve ter parentId de uma Story (se não for top-level)
INV-013: Story deve ter parentId de uma Epic (se não for top-level)
INV-014: Tarefa concluída não pode receber novos apontamentos
INV-015: Tarefa cancelada não pode ser reaberta
INV-016: storyPoints >= 0
```

### Apontamento
```
INV-017: Total de horas de uma pessoa no mesmo dia não pode exceder 24h
INV-018: Horas devem ser múltiplas de 0.25 (15 min)
INV-019: Apontamento não pode ser em data futura
INV-020: Apontamento só pode ser aprovado por gestor do projeto
INV-021: Apontamento rejeitado deve ter motivo
INV-022: Apontamento aprovado não pode ser editado ou deletado
```

### Alocação
```
INV-023: Soma dos percentuais de alocação de uma pessoa não pode exceder 100%
INV-024: Alocação não pode se sobrepor (datas) com outra alocação da mesma pessoa
INV-025: Alocação hard tem prioridade sobre soft em conflitos
INV-026: Pessoa não pode ser alocada em período de férias
INV-027: percentualAlocacao entre 0.1 e 1.0, múltiplo de 0.05
```

### Margem
```
INV-028: MargemPercentual = ((receitaReconhecida - custoReal) / receitaReconhecida) × 100
INV-029: Margem "vermelha" quando < 50% do target
INV-030: Margem "amarela" quando entre 50% e 99% do target
INV-031: Margem "verde" quando >= target
```

## 6.2 Permission Rules (RBAC)

```yaml
roles:
  admin:
    description: "Full access to all features"
    permissions: ["*"]
    scope: "tenant"

  gestor:
    description: "Project manager — manages team and projects"
    permissions:
      - "project:create"
      - "project:update"
      - "project:delete"
      - "project:view"
      - "sprint:manage"
      - "task:create"
      - "task:assign"
      - "time_entry:approve"
      - "time_entry:view_team"
      - "allocation:create"
      - "allocation:remove"
      - "person:view"
      - "dashboard:executive"
      - "copilot:ask"
    scope: "project"

  consultor:
    description: "Team member — logs hours and manages own tasks"
    permissions:
      - "project:view"
      - "task:create"
      - "task:update_own"
      - "time_entry:create_own"
      - "time_entry:view_own"
      - "person:view_own"
      - "dashboard:personal"
      - "copilot:ask"
    scope: "self"

  financeiro:
    description: "Financial view — margins, budgets, invoices"
    permissions:
      - "project:view"
      - "contract:view"
      - "contract:update"
      - "dashboard:executive"
      - "dashboard:financial"
      - "copilot:ask"
    scope: "tenant"

  cliente:
    description: "External client — sees own projects"
    permissions:
      - "project:view_client"
      - "dashboard:client"
    scope: "client"
```

## 6.3 Validation Rules for Critical Operations

```yaml
start_project:
  pre_conditions:
    - project.status == "planejado"
    - project.alocacoes.length > 0
    - project.margemTarget != null
  post_conditions:
    - project.status == "ativo"
    - margemSnapshot.created

approve_time_entry:
  pre_conditions:
    - actor.role in ["gestor", "admin"]
    - entry.status == "pendente"
    - entry.projetoId in actor.projects
  post_conditions:
    - entry.status == "aprovado"
    - entry.aprovadoPor == actor.id
    - entry.dataAprovacao == now
    - project.margem recalculada

create_allocation:
  pre_conditions:
    - person (allocation.pessoaId) exists
    - project (allocation.projetoId) exists
    - no overlapping allocations
    - total allocation <= 100%
    - person not on vacation
  post_conditions:
    - allocation created
    - project.custoImpacto updated
```

---

# 7. Gherkin Acceptance Criteria

## 7.1 Sprint 1 — Kanban + Tasks

```gherkin
Feature: Project Management - Kanban Board

  Background:
    Given I am logged in as a "gestor"
    And I have a project "App Mobile XPTO" of type "time_materials"

  Scenario: Create a task on Kanban board
    Given I am on the project "App Mobile XPTO" board
    When I click "Add Task" in column "A Fazer"
    And I fill in:
      | Campo       | Valor             |
      | título      | Implementar login |
      | tipo        | task              |
      | prioridade  | alta              |
      | responsável | João Silva        |
    And I click "Criar"
    Then a new task "Implementar login" appears in column "A Fazer"
    And the task count in "A Fazer" is 1

  Scenario: Move task between columns
    Given task "Implementar login" is in column "A Fazer"
    When I drag the task to column "Em Andamento"
    Then the task status is "em_andamento"
    And the task appears in column "Em Andamento"

  Scenario: Create Epic → Story → Task hierarchy
    Given I am on project "App Mobile XPTO"
    When I create an epic titled "Módulo de Autenticação"
    And I create a story with title "Login Social" parented to epic "Módulo de Autenticação"
    And I create a task with title "Implementar Google Login" parented to story "Login Social"
    Then epic "Módulo de Autenticação" appears with expand indicator
    When I expand the epic
    Then I see story "Login Social"
    And I see task "Implementar Google Login"

  Scenario: Estimate task with story points
    Given I am editing task "Implementar login"
    When I set storyPoints to 8
    And I save
    Then the task shows "8 SP" badge
    And the sprint total SP recalculates

  Scenario: Add label and due date
    Given I am editing task "Implementar login"
    When I add label "frontend"
    And I add label "prioridade"
    And I set dataVencimento to "2026-08-15"
    Then the task shows labels "frontend" and "prioridade"
    And the task shows due date "2026-08-15"
```

## 7.2 Sprint 2 — Scrum

```gherkin
Feature: Sprint Management

  Background:
    Given I am logged in as "gestor"
    And I have project "App Mobile XPTO" with status "ativo"

  Scenario: Create sprint
    Given I am on project "App Mobile XPTO"
    When I click "Criar Sprint"
    And I fill in:
      | Campo      | Valor             |
      | nome       | Sprint 1          |
      | dataInicio | 2026-08-01        |
      | dataFim    | 2026-08-14        |
    And I click "Criar"
    Then sprint "Sprint 1" is created with status "planejada"

  Scenario: Start sprint (moves from planned to active)
    Given sprint "Sprint 1" with status "planejada"
    And the project "App Mobile XPTO" has status "ativo"
    When I click "Iniciar Sprint" on sprint "Sprint 1"
    Then sprint status changes to "ativa"
    And a burndown chart is initialized for the sprint

  Scenario: Move tasks to sprint
    Given sprint "Sprint 1" is "planejada"
    And task "Implementar login" is in backlog with 8 SP
    When I drag task "Implementar login" to sprint "Sprint 1"
    Then task "Implementar login" appears in sprint "Sprint 1"
    And sprint total SP is 8

  Scenario: Complete sprint
    Given sprint "Sprint 1" is "ativa"
    And task "Implementar login" has status "concluido"
    And task "Criar banco" has status "em_andamento"
    When I click "Concluir Sprint" on sprint "Sprint 1"
    Then sprint status changes to "concluida"
    And task "Implementar login" stays "concluido"
    And task "Criar banco" moves back to "backlog"
    And velocity is calculated based on concluded SP

  Scenario: View burndown
    Given sprint "Sprint 1" is "ativa"
    And I am on sprint detail view
    Then I see a burndown chart with:
      | Dia | Restante | Ideal |
      | 1   | 40       | 40    |
      | 7   | 22       | 20    |
      | 14  | 5        | 0     |
```

## 7.3 Sprint 3 — Timesheet + Margin

```gherkin
Feature: Timesheet and Real-Time Margin

  Background:
    Given I am logged in as "consultor"
    And I am allocated to project "App Mobile XPTO" at 80%
    And task "Implementar login" is assigned to me

  Scenario: Log time with timer
    Given I am on the timesheet page
    When I click start timer on task "Implementar login"
    And I work for 2 hours
    And I click stop timer
    Then a time entry is created with:
      | Campo     | Valor                |
      | horas     | 2                    |
      | tarefa    | Implementar login    |
      | tipo      | faturavel            |
      | data      | <today>              |
    And the timer stops

  Scenario: Log time manually
    Given I am on the timesheet page
    When I click "Adicionar Horas"
    And I fill in:
      | Campo      | Valor                  |
      | tarefa     | Implementar login      |
      | horas      | 3.5                    |
      | tipo       | faturavel              |
      | data       | 2026-08-10             |
      | descricao  | Desenvolvimento tela   |
    And I click "Salvar"
    Then a time entry is created with 3.5 hours

  Scenario: See project margin update in real time
    Given project "App Mobile XPTO" has:
      | Campo            | Valor  |
      | receitaPrevista  | 50000  |
      | budgetHoras      | 200    |
      | margemTarget     | 35     |
    And João Silva has custoHora = R$ 100
    When João logs 5 hours as "faturavel" on project "App Mobile XPTO"
    Then project margin recalculates to reflect the new cost
    And the margin snapshot is updated

  Scenario: Gestor approves time entry
    Given I am logged in as "gestor"
    And time entry of "João Silva" with 5h on "App Mobile XPTO" is "pendente"
    When I click "Aprovar" on that time entry
    Then entry status changes to "aprovado"
    And project margin is recalculated
    And João can no longer edit that entry

  Scenario: Gestor rejects time entry with reason
    Given I am logged in as "gestor"
    And time entry of "João Silva" with 8h on "2026-08-15" is "pendente"
    When I click "Rejeitar"
    And I fill motivo: "Horas excedem o planejado para tarefa"
    Then entry status changes to "rejeitado"
    And João receives notification with the reason

  Scenario: Budget vs Actual view
    Given project "App Mobile XPTO" has budgetHoras = 200
    And total hours logged = 120
    When I view the project budget tab
    Then I see:
      | Métrica       | Valor |
      | Budget horas  | 200   |
      | Realizado     | 120   |
      | Restante      | 80    |
      | % Utilizado   | 60%   |
```

## 7.4 AI Copilot

```gherkin
Feature: AI Copilot - Natural Language Queries

  Background:
    Given I am logged in as "gestor"
    And I have 3 active projects with different margins

  Scenario: Ask about project margin
    When I ask the copilot "Qual projeto está com pior margem?"
    Then the copilot responds with:
      | Attribute    | Value                                                   |
      | resposta     | "O projeto 'App Mobile XPTO' está com margem de 12%"   |
      |              | "23% abaixo do target de 35%."                          |
      |              | "Principais fatores: 40h não-faturáveis, 2 sprints de   |
      |              | atraso, utilização em 58%."                              |

  Scenario: Ask about available resources
    When I ask the copilot "Quem está disponível com skill React?;"
    Then the copilot responds with a list of people
    And I see:
      | Nome        | Skill | Nível    | Disponibilidade |
      | Maria Souza | React | Avançado | 60%             |
      | Pedro Lima  | React | Pleno    | 80%             |

  Scenario: Automatic risk detection
    Given project "App Mobile XPTO" has margin 12% (target 35%)
    When I open the dashboard
    Then I see a risk alert: "Projeto 'App Mobile XPTO' com margem 23% abaixo do target"
    And the recommendation: "Revisar horas não-faturáveis, realocar 1 recurso"

  Scenario: Get project summary
    When I ask the copilot "Resuma o status da Sprint 1"
    Then the copilot responds with a summary containing:
      - Total story points: completed / planned
      - Tasks concluded
      - Main blockers
      - Team velocity
      - Hours logged vs planned

  Scenario: Create task from conversation
    When I tell the copilot "Crie uma tarefa para revisar o código do login"
    Then a new task "Revisar código do login" is created
    And the task is added to the backlog of the current project
    And the copilot asks me to assignee and priority
```

## 7.5 Allocation

```gherkin
Feature: Resource Allocation

  Background:
    Given I am logged in as "gestor"
    And I have people: "João Silva" (senior, R$120/h), "Maria Souza" (pleno, R$80/h)
    And I have project "App Mobile XPTO" with status "ativo"

  Scenario: Allocate person to project
    When I allocate "João Silva" to "App Mobile XPTO"
    And I set:
      | Campo               | Valor    |
      | percentualAlocacao  | 0.5      |
      | dataInicio          | 2026-08-01 |
      | dataFim             | 2026-12-31 |
      | tipo                | hard     |
    Then "João Silva" is allocated at 50% to "App Mobile XPTO"
    And the project cost impact is calculated: R$ 120/h × 80h/mês × 50% = R$ 4.800/mês
    And the project margin preview reflects the new cost

  Scenario: See capacity conflict
    Given "João Silva" is allocated 60% to "Projeto Alpha"
    When I try to allocate "João Silva" at 60% to "App Mobile XPTO"
    Then I see a conflict warning: "Total de alocação excede 100%"
    And I am offered to override or adjust

  Scenario: Block allocation during vacation
    Given "João Silva" has férias from 2026-09-01 to 2026-09-15
    When I try to allocate "João Silva" at 50% from 2026-09-01 to 2026-09-30
    Then I see a conflict warning: "Pessoa está de férias de 01/09 a 15/09"
    And the system suggests: "Alocar a partir de 16/09 com percentual maior?"

  Scenario: View capacity planning board
    Given I have allocations for 10 people across 5 projects
    When I open the capacity planning view
    Then I see a timeline with:
      - Each person as a row
      - Each allocation as a colored bar
      - Availability shown as white space
      - Bench people grouped at the bottom
    And I can filter by skill and senioridade
```

---

# 8. Architecture Decision Records (ADRs)

> **Nota:** As ADRs abaixo foram revisadas e otimizadas para startup bootstrap com foco no mercado brasileiro.
> Consulte o documento [`architecture-review.md`](./architecture-review.md) para a versão final com:
> - Stack ajustada para baixo custo (~US$ 144/mês de infra)
> - Tecnologias escolhidas pela disponibilidade de mão de obra no Brasil
> - Decisões de infraestrutura (Railway, não AWS)
> - Estratégia de custo de IA (cache + rate limit + GPT-4o-mini)
>
> **Stack final aprovada:** Node.js 22 + Fastify 5.x + Prisma 6.x + PostgreSQL 16 + Railway + BullMQ + Zod + TypeScript (stack única)

## ADR-001: Modular Monolith with Event-Driven Design

```
Status: Approved (reaffirmed)
Date: 2026-07-15

Context:
The MVP needs to ship in 22 weeks. Microservices add deployment,
observability, and data synchronization complexity that would delay
delivery. The Brazilian market has limited professionals with production
microservices experience. A bootstrapped startup cannot afford the
operational overhead.

Decision:
Use a modular monolith architecture:
- Single deployable unit
- Code organized by bounded contexts (packages/modules)
- Domain events for inter-context communication
- Each module has its own database schema (schemas in PostgreSQL)
- Modules communicate only via events + in-memory calls (no direct DB access)

Consequences:
+ Faster development and deployment (MVP)
+ Easier debugging and testing
+ Consistent transactions within a context
- Eventual migration to microservices will require extraction
- Strict module boundaries must be enforced in code reviews
```

## ADR-002: PostgreSQL as Single Database with Schema Separation

```
Status: Approved
Date: 2026-07-15

Context:
Each bounded context has distinct data ownership. We need data
consistency but eventual service separation.

Decision:
Single PostgreSQL database with schema per context:
- projetos: project, sprint, task tables
- timesheet: time_entry, approval tables
- financeiro: budget, margin_snapshot, contract tables
- alocacao: person, allocation, skill tables
- clientes: client, contract tables

Consequences:
+ ACID transactions within a schema
+ Simple deployment (1 DB)
+ Schema separation enables future migration
- Cannot have different scaling per context
- Schema changes require coordination
```

## ADR-003: REST-first with Optional tRPC (GraphQL Apenas para Dashboards)

```
Status: SUPERSEDED by ADR-005 in architecture-review.md
Date: 2026-07-15 (revised)

Context (revisado):
GraphQL adiciona complexidade operacional (resolvers aninhados,
cache, schema stitching) que uma startup bootstrap não precisa.
REST é mais simples, mais barato de manter, e tem ferramental
mais maduro. O mercado brasileiro tem mais devs experientes em REST.

Decision (revisada):
- REST como padrão (Fastify) para 90% da API
- tRPC para queries complexas (type-safe end-to-end com Zod)
- GraphQL APENAS em último caso, para dashboards muito complexos
- OpenAPI gerado automaticamente pelo Fastify Swagger

Consequences:
+ API mais simples e barata de manter
+ OpenAPI documentation automática
+ Cache HTTP nativo
+ Menos conceitos para o time aprender
- Perde flexibilidade de nested queries do GraphQL
  (compensado pelo tRPC)
```

## ADR-004: CQRS Leve com Materialized Views (não Event Sourcing)

```
Status: Approved
Date: 2026-07-15

Context:
Margin calculation is the core differentiator (real-time margin).
It depends on multiple aggregates (apontamentos, rates, budgets)
and is both updated frequently and queried constantly.

Decision:
Use CQRS LEVE for margin calculation:
- Command side: time_entry.created domain event → recalcula margem
- Query side: PostgreSQL MATERIALIZED VIEW `margin_snapshot`
- Refresh CONCURRENTLY após cada aprovação de hora
- NÃO usar Event Sourcing (caro, complexo, pouca mão de obra BR)

Por que NÃO Event Sourcing:
- Armazenamento O(n) por evento (caro para startup bootstrap)
- Reconstrução de estado complexa
- Mercado brasileiro: poucos devs com experiência em Event Sourcing
- Para o MVP, o custo operacional não se justifica

Consequences:
+ Fast reads (< 10ms em vez de recalcular na hora)
+ Implementação simples (SQL puro, sem infra extra)
+ Diferencial de margem em tempo real preservado
- Latência de ~500ms (aceitável para o caso de uso)
- View precisa de refresh manual (CONCURRENTLY)
```

## ADR-005: AI Copilot with RAG + Cache + Rate Limit (Cost-Optimized)

```
Status: Approved (revised for cost control)
Date: 2026-07-15

Context:
LLM API calls cost US$ 0.01-0.03 each. Without optimization,
1.000 queries/day would cost US$ 300-900/month — inviável para
startup bootstrap.

Decision:
RAG + Cache + Rate Limit + Modelo Mais Barato:

1. Cache (Redis): hash da pergunta + tenant, TTL 5 min
   → Hit rate esperado: 40-60%, economia de US$ 120-540/mês

2. Modelo: GPT-4o-mini (US$ 0.15/1M input tokens)
   → 94% mais barato que GPT-4o (US$ 2.50/1M input tokens)
   → GPT-4o só para análises muito complexas

3. Rate limit por plano:
   - Free: 10 perguntas/dia
   - Pro: 500 perguntas/dia

4. Contexto mínimo: Query builder extrai só dados relevantes
   → Contexto médio: 2-5KB (vs 50-100KB sem otimização)

5. Fila (BullMQ): requisições de IA passam por fila com rate limit
   → Evita picos de custo
   → Retry automático se API falhar

Custo projetado:
  Sem otimização: US$ 900/mês
  Com otimização: US$ 80/mês (para 100 tenants ativos)
  Economia: ~91%

Data flow:
  User: "Qual projeto está com pior margem?"
    ↓
  Rate limit check → se excedeu, retorna erro
    ↓
  Cache check → se já respondido, retorna resposta
    ↓
  Classifier: type=analytics, entity=margin, action=compare
    ↓
  Query Builder: SELECT project, margin FROM margins LIMIT 1
    ↓
  Context: { project: "App Mobile XPTO", margin: 0.12 }
    ↓
  LLM (gpt-4o-mini): "O projeto 'App Mobile XPTO' está com 12%..."
    ↓
  Cache response (TTL 5 min) + Retorna ao usuário
```

## ADR-006: Rate Limiting and Multi-Tenancy

```
Status: Approved
Date: 2026-07-15

Context:
Multi-tenant SaaS requires isolation between tenants and fair resource
usage.

Decision:
- Row-level security in PostgreSQL (RLS) for data isolation
- Tenant context from JWT (X-Tenant-Id header)
- Rate limiting per tenant: 1000 req/min
- Separate cache namespaces per tenant
- No cross-tenant data access allowed at DB level

Consequences:
+ Strong data isolation at DB level
+ No accidental cross-tenant leaks
+ Efficient resource usage (shared infra)
- RLS adds some complexity to queries
- All queries must include tenant context
```

## ADR-007: State Machine for Workflow Enforcement

```
Status: Approved
Date: 2026-07-15

Context:
Key domain entities (projeto, tarefa, sprint, time entry) have strict
state transitions that must be enforced to maintain data integrity.

Decision:
Implement State Machine pattern for all stateful entities:
- States and transitions defined in code (TypeScript enum + transition map)
- State transitions validated before any write
- Pre-conditions and post-conditions enforced
- Invalid transitions return 422 with explanation
- History of state changes persisted in audit log

Consequences:
+ Guaranteed data consistency
+ Clear error messages for invalid operations
+ Audit trail of all state changes
+ Testable state machines
- Extra validation code
- Performance overhead for state checks
```

---

# 9. Security Specifications

## 9.1 Authentication

```
Method: JWT (JSON Web Tokens)
Provider: Auth0
Token type: Bearer
Token expiry: Access (15 min) + Refresh (7 days)
Multi-factor: Optional (Enterprise)
SSO: SAML 2.0 / OpenID Connect (Enterprise)
```

## 9.2 Authorization (RBAC)

```yaml
enforcement:
  - All API requests MUST include valid JWT in Authorization header
  - All requests MUST include X-Tenant-Id header
  - RLS policies in PostgreSQL enforce tenant isolation
  - RBAC checks at API Gateway and Application layers
  - Role-based field filtering in GraphQL resolvers

data_isolation:
  - Row-Level Security (RLS) on ALL tables
  - Tenant context from X-Tenant-Id header
  - Cross-tenant access returns 403 or empty result
  - Encrypted at rest (AES-256)
  - Encrypted in transit (TLS 1.3)
```

## 9.3 Audit Logging

```yaml
events_to_log:
  - All state transitions (project, task, sprint, time entry)
  - All financial operations (margin changes, approvals)
  - All allocation changes
  - AI copilot queries (anonymized)
  - User authentication events
  - Permission changes

audit_log_schema:
  eventId: uuid
  timestamp: datetime
  actorId: string
  actorRole: string
  action: string
  entityType: string
  entityId: string
  oldValue: json
  newValue: json
  tenantId: string
  ipAddress: string
  userAgent: string
```

---

# 10. Performance Specifications

## 10.1 SLAs

```
API Response Time (p95):
  - Simple queries (GET /projects, GET /tasks): < 200ms
  - Complex queries (dashboard analytics): < 1s
  - Mutations (create/update): < 500ms
  - AI Copilot: < 3s
  
Availability:
  - API: 99.9% uptime
  - Scheduled maintenance: notified 7 days in advance
  
Throughput:
  - 1000 concurrent users per tenant
  - 100 req/s per tenant (burst)
  - 10M time entries/month per tenant
```

## 10.2 Database Indexing Strategy

```sql
-- Projects
CREATE INDEX idx_projeto_tenant_status ON projeto(tenant_id, status);
CREATE INDEX idx_projeto_cliente ON projeto(cliente_id);

-- Tasks
CREATE INDEX idx_tarefa_projeto_status ON tarefa(projeto_id, status);
CREATE INDEX idx_tarefa_sprint ON tarefa(sprint_id);
CREATE INDEX idx_tarefa_responsavel ON tarefa(responsavel_id);
CREATE INDEX idx_tarefa_parent ON tarefa(parent_id);

-- Time entries
CREATE INDEX idx_apontamento_pessoa_data ON apontamento(pessoa_id, data);
CREATE INDEX idx_apontamento_projeto ON apontamento(projeto_id);
CREATE INDEX idx_apontamento_status ON apontamento(status) WHERE status = 'pendente';
CREATE INDEX idx_apontamento_tarefa ON apontamento(tarefa_id);

-- Allocations
CREATE INDEX idx_alocacao_pessoa ON alocacao(pessoa_id, data_inicio, data_fim);
CREATE INDEX idx_alocacao_projeto ON alocacao(projeto_id);

-- Margin snapshots
CREATE INDEX idx_margem_projeto_data ON margem_snapshot(projeto_id, data DESC);

-- People
CREATE INDEX idx_pessoa_skills ON pessoa USING GIN(skills);
CREATE INDEX idx_pessoa_tenant_ativo ON pessoa(tenant_id, ativo);
```

## 10.3 Caching Strategy

```
Redis Cache:
  - Project details: TTL 5 min
  - Tasks by sprint: TTL 2 min
  - Dashboard aggregations: TTL 1 min
  - Person availability: TTL 1 min
  - Margin snapshots: TTL 30s (near real-time)
  - AI copilot responses: TTL 5 min (per question hash)

Cache invalidation:
  - On any mutation → invalidate related cache keys
  - On time entry create → invalidate project margin cache
  - On allocation change → invalidate capacity cache
```

---

# 11. Error Handling Specifications

## 11.1 Error Response Format

```json
{
  "error": {
    "code": "MARGEM_ABAIXO_TARGET",
    "message": "A margem do projeto está 23% abaixo do target configurado",
    "details": {
      "projectId": "abc-123",
      "margemAtual": 12.0,
      "margemTarget": 35.0,
      "gap": 23.0
    },
    "requestId": "req-xyz-789",
    "timestamp": "2026-07-15T10:30:00Z"
  }
}
```

## 11.2 Error Catalog

```yaml
4xx Errors:
  VALIDATION_ERROR:
    status: 400
    description: "Invalid input data"
    
  UNAUTHORIZED:
    status: 401
    description: "Missing or invalid authentication"
    
  FORBIDDEN:
    status: 403
    description: "Insufficient permissions for this action"
    
  NOT_FOUND:
    status: 404
    description: "Resource not found"
    
  CONFLICT:
    status: 409
    examples:
      - "Sprint already active on this project"
      - "Person already allocated at 100%"
      - "Time entry already approved"
    
  INVALID_STATE_TRANSITION:
    status: 422
    description: "Cannot transition entity to requested state"
    examples:
      - "Cannot start sprint: project is not active"
      - "Cannot complete already completed task"
      - "Cannot approve entry: entry not in pending status"
    
  RATE_LIMITED:
    status: 429
    headers:
      Retry-After: "60"

5xx Errors:
  INTERNAL_ERROR:
    status: 500
    description: "Unexpected server error"
    
  SERVICE_UNAVAILABLE:
    status: 503
    description: "Temporary service outage"
```

## 11.3 Idempotency

```yaml
idempotency:
  - All POST and PATCH requests support Idempotency-Key header
  - Key stored in Redis with 24h TTL
  - Same key within 24h returns original response (no duplicate)
  - Key format: UUID v4
  
  Response headers for idempotent operations:
    - Idempotency-Key: (echoed from request)
    - Idempotency-Replay: true/false (whether this was a replay)
```

---

# 12. Glossary

| Termo | Definição |
|---|---|
| **Alocação** | Vínculo de uma pessoa a um projeto com percentual de disponibilidade |
| **Apontamento** | Registro de horas trabalhadas em uma tarefa/projeto |
| **Bench** | Período em que uma pessoa não está alocada a nenhum projeto |
| **Budget vs Actual** | Comparação entre orçamento planejado e realizado |
| **Bounded Context** | Limite lógico de um domínio (DDD) |
| **Burndown** | Gráfico que mostra trabalho restante vs tempo em uma sprint |
| **Capacity Planning** | Planejamento de capacidade da equipe |
| **CustoHora** | Custo interno por hora de trabalho de uma pessoa |
| **Epic** | Grande iniciativa que se desdobra em stories |
| **Faturavel** | Hora que pode ser cobrada do cliente |
| **Fixed Price** | Contrato com valor fixo pré-definido |
| **Gherkin** | Linguagem Given/When/Then para especificação de comportamento |
| **Kanban** | Método visual de gestão de fluxo de trabalho |
| **Margem** | Diferença entre receita e custo, em percentual |
| **MargemSnapshot** | Instantâneo da margem em um ponto no tempo |
| **Milestone** | Marco contratual que dispara faturamento |
| **NaoFaturavel** | Hora que não pode ser cobrada (ex: reunião interna) |
| **RAG** | Retrieval-Augmented Generation — técnica de IA com dados próprios |
| **Rate Card** | Tabela de preços/custos por perfil |
| **RBAC** | Role-Based Access Control |
| **Scrum** | Framework ágil com sprints, papéis e ritos |
| **Skills Matrix** | Matriz de competências da equipe |
| **Sprint** | Iteração com prazo fixo no Scrum |
| **Staffing** | Processo de alocar pessoas a projetos |
| **Story Points** | Unidade de medida de esforço relativo |
| **T&M** | Time & Materials — contrato por horas trabalhadas |
| **Timesheet** | Registro de horas trabalhadas |
| **Utilization** | Percentual de horas faturáveis vs horas disponíveis |
| **Velocity** | Média de story points entregues por sprint |
| **Workflow** | Sequência de estados e transições de uma entidade |

---

# Appendix A: File Structure

```
src/
├── application/
│   ├── projects/
│   │   ├── use-cases/
│   │   │   ├── CreateProjectUseCase.ts
│   │   │   ├── StartProjectUseCase.ts
│   │   │   └── CompleteProjectUseCase.ts
│   │   └── dto/
│   │       └── ProjectDTO.ts
│   ├── tasks/
│   │   ├── use-cases/
│   │   │   ├── CreateTaskUseCase.ts
│   │   │   ├── UpdateTaskStatusUseCase.ts
│   │   │   └── ReorderTaskUseCase.ts
│   │   └── dto/
│   ├── timesheet/
│   │   ├── use-cases/
│   │   │   ├── CreateTimeEntryUseCase.ts
│   │   │   ├── ApproveTimeEntryUseCase.ts
│   │   │   └── RejectTimeEntryUseCase.ts
│   │   └── dto/
│   ├── allocations/
│   │   └── use-cases/
│   │       ├── CreateAllocationUseCase.ts
│   │       └── RemoveAllocationUseCase.ts
│   ├── copilot/
│   │   └── use-cases/
│   │       ├── AskQuestionUseCase.ts
│   │       └── DetectRisksUseCase.ts
│   └── dashboard/
│       └── use-cases/
│           └── GetExecutiveDashboardUseCase.ts
│
├── domain/
│   ├── project/
│   │   ├── Project.ts
│   │   ├── ProjectState.ts
│   │   └── ProjectRepository.ts (interface)
│   ├── task/
│   │   ├── Task.ts
│   │   ├── TaskState.ts
│   │   └── TaskRepository.ts
│   ├── sprint/
│   │   ├── Sprint.ts
│   │   ├── SprintState.ts
│   │   └── SprintRepository.ts
│   ├── time-entry/
│   │   ├── TimeEntry.ts
│   │   ├── TimeEntryState.ts
│   │   └── TimeEntryRepository.ts
│   ├── person/
│   │   ├── Person.ts
│   │   └── PersonRepository.ts
│   ├── allocation/
│   │   ├── Allocation.ts
│   │   └── AllocationRepository.ts
│   ├── margin/
│   │   ├── MarginSnapshot.ts
│   │   └── MarginRepository.ts
│   ├── client/
│   │   ├── Client.ts
│   │   └── ClientRepository.ts
│   ├── events/
│   │   ├── DomainEvent.ts
│   │   ├── TimeEntryCreatedEvent.ts
│   │   ├── MarginChangedEvent.ts
│   │   └── RiskDetectedEvent.ts
│   └── services/
│       ├── MarginCalculationService.ts
│       ├── CapacityValidationService.ts
│       └── RiskDetectionService.ts
│
├── infrastructure/
│   ├── persistence/
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── repos/
│   │   │   ├── PrismaProjectRepository.ts
│   │   │   ├── PrismaTaskRepository.ts
│   │   │   └── PrismaTimeEntryRepository.ts
│   │   └── migrations/
│   ├── events/
│   │   ├── InProcessEventBus.ts
│   │   ├── BullMQQueue.ts
│   │   ├── copilotQueue.ts
│   │   └── EventHandlers/
│   │       ├── MarginRecalculatorHandler.ts
│   │       ├── AlertDispatcherHandler.ts
│   │       └── CopilotWorker.ts
│   ├── ai/
│   │   ├── LLMClient.ts
│   │   ├── IntentClassifier.ts
│   │   └── QueryBuilder.ts
│   ├── auth/
│   │   ├── JWTValidator.ts
│   │   └── RBACEnforcer.ts
│   └── cache/
│       └── RedisCache.ts
│
├── api/
│   ├── rest/
│   │   ├── controllers/
│   │   │   ├── ProjectController.ts
│   │   │   ├── TaskController.ts
│   │   │   └── TimeEntryController.ts
│   │   └── middleware/
│   │       ├── auth.ts
│   │       ├── tenant.ts
│   │       └── rateLimiter.ts
│   └── graphql/
│       ├── resolvers/
│       │   ├── projectResolver.ts
│       │   ├── taskResolver.ts
│       │   └── dashboardResolver.ts
│       ├── schema.ts
│       └── types/
│
└── shared/
    ├── errors/
    │   ├── AppError.ts
    │   ├── ValidationError.ts
    │   └── BusinessRuleViolationError.ts
    ├── guards/
    │   ├── StateMachineGuard.ts
    │   └── RBACGuard.ts
    ├── value-objects/
    │   ├── Money.ts
    │   ├── Hours.ts
    │   └── Percentage.ts
    └── utils/
        ├── idempotency.ts
        └── pagination.ts

tests/
├── unit/
│   ├── domain/
│   │   ├── Project.test.ts
│   │   ├── TaskState.test.ts
│   │   └── MarginCalculation.test.ts
│   └── application/
│       ├── CreateTimeEntryUseCase.test.ts
│       └── ApproveTimeEntryUseCase.test.ts
├── integration/
│   ├── repositories/
│   │   ├── ProjectRepository.test.ts
│   │   └── TimeEntryRepository.test.ts
│   └── api/
│       ├── project.test.ts
│       └── timesheet.test.ts
└── e2e/
    ├── full-flow.test.ts
    └── copilot.test.ts
```

---

# Appendix B: State Machine Test Matrix

```
Entity: Tarefa
                                 Valid transitions
                                 ─────────────────
  backlog      → a_fazer        ✓
  backlog      → cancelado      ✓
  a_fazer      → em_andamento   ✓
  a_fazer      → cancelado      ✓
  em_andamento → em_revisao     ✓
  em_andamento → concluido      ✓
  em_andamento → a_fazer        ✓
  em_andamento → cancelado      ✓
  em_revisao   → em_andamento   ✓
  em_revisao   → concluido      ✓
  concluido    → *              ✗ (terminal)
  cancelado    → *              ✗ (terminal)

Invalid transitions (should return 422):
  backlog      → concluido      ✗
  backlog      → em_revisao     ✗
  a_fazer      → em_revisao     ✗
  concluido    → a_fazer        ✗
  concluido    → em_andamento   ✗
```

---

*This SDD document is a living specification. All code must conform to these specs. Changes to the specification require ADR approval.*
