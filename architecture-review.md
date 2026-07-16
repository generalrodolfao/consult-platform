# Architecture Review — Gold-Level, Low-Cost, Brazilian Market

## Revisão Profissional das ADRs para SaaS Bootstrap

---

# Contexto

Esta revisão parte de três restrições não negociáveis:

| Restrição | Impacto |
|---|---|
| **Startup bootstrap (capital próprio)** | Cada centavo conta. Infraestrutura enxuta. Sem folha para times grandes. Sem burn rate para experimentos caros. |
| **Disponibilidade de mão de obra no Brasil** | A stack precisa ter mercado de trabalho amplo no Brasil. Se um dev sair, preciso repor em semanas, não meses. |
| **Padrão ouro de arquitetura** | O código precisa ser limpo, testável, escalável e profissional — dívida técnica controlada desde o dia 1. |

---

# Stack Final Proposta

```
┌────────────────────────────────────────────────────────────┐
│                    APRESENTAÇÃO                             │
│  React 19 + Tailwind 4 + shadcn/ui (web)                   │
│  React Native 0.76+ (mobile)                               │
│  TanStack Query (server state) + Zustand (client state)    │
├────────────────────────────────────────────────────────────┤
│                       API                                   │
│  Fastify (Node.js 22) — REST-first                         │
│  tRPC (opcional, para queries complexas)                   │
│  Zod — validação em runtime                                │
├────────────────────────────────────────────────────────────┤
│                    APLICAÇÃO                                 │
│  Node.js 22 + TypeScript 5.x                               │
│  Clean Architecture (por pacote, não por microsserviço)    │
│  Domain Events em processo (BullMQ para async pesado)       │
├────────────────────────────────────────────────────────────┤
│                   INFRAESTRUTURA                             │
│  Railway (PaaS — nixpacks + Docker)                        │
│  PostgreSQL 16 (Railway plugin)                            │
│  Redis (Railway plugin)                                    │
│  GitHub Actions (CI/CD) + Dockerfile                       │
├────────────────────────────────────────────────────────────┤
│                     DADOS                                    │
│  Prisma 6.x (ORM)                                          │
│  PostgreSQL + schemas por bounded context                  │
│  Row-Level Security para multi-tenancy                     │
│  Materialized views para margem (CQRS leve)                 │
├────────────────────────────────────────────────────────────┤
│                      IA                                     │
│  LangChain + Claude API / GPT-4o-mini                      │
│  RAG com cache agressivo (Redis)                           │
│  Rate limiting por tenant para controle de custo           │
└────────────────────────────────────────────────────────────┘
```

## Por que essa stack?

| Tecnologia | Mercado BR | Custo | Maturidade |
|---|---|---|---|
| **Node.js** | Altíssimo — 60%+ dos devs web brasileiros | Grátis | Excelente |
| **React** | Dominante no Brasil | Grátis | Excelente |
| **TypeScript** | Padrão de mercado no BR | Grátis | Excelente |
| **PostgreSQL** | Amplamente usado | Grátis (self) / $15/mês (DO) | Excelente |
| **Prisma** | Muito popular no BR | Grátis | Excelente |
| **Fastify** | Crescente, mais rápido que Express | Grátis | Excelente |
| **Railway** | Crescendo no BR, popular entre devs solo | 5x mais barato que AWS, 2x mais barato que DO | Boa |
| **GitHub Actions** | Padrão da indústria | Grátis (2000 min/mês) | Excelente |

---

# ADRs Revisados

---

## ADR-001: Modular Monolith (não Microsserviços)

**Status:** Aprovado — ainda mais crítico para bootstrap

**Contexto:** Microsserviços exigem times dedicados, observabilidade complexa, deploy coordenado, debugging distribuído. Para uma startup bootstrap com 2-5 devs, isso é inviável. O mercado brasileiro tem poucos profissionais com experiência em microsserviços bem implementados.

**Decisão:** Modular Monolith com boundaries claras.

```
app/
├── modules/
│   ├── projetos/          # Contexto de Projetos
│   ├── timesheet/         # Contexto de Timesheet
│   ├── financeiro/        # Contexto Financeiro
│   ├── alocacao/          # Contexto de Pessoas
│   ├── clientes/          # Contexto de Clientes
│   └── copilot/           # Contexto de IA
├── shared/
│   ├── domain/            # Value Objects, Base Entities
│   ├── errors/            # Error hierarchy
│   └── events/            # In-process Event Bus
└── api/
    ├── rest/              # Fastify routes
    └── graphql/           # Apollo (apenas dashboards)
```

**Regras do Modular Monolith:**
- Módulos se comunicam APENAS via interfaces (domain events, in-memory calls)
- Nenhum módulo acessa direto o repositório de outro módulo
- Cada módulo tem seu schema no PostgreSQL
- Testes unitários dentro de cada módulo

**Por que NÃO usar Next.js full-stack:**
- Next.js é excelente para apps centrados em conteúdo/páginas
- Para um sistema com domínio rico (DDD, eventos, regras complexas), um backend separado com Clean Architecture é mais adequado
- Manutenção de longo prazo: backend separado permite evoluir API independente do frontend
- O mercado brasileiro tem muitos devs Node.js que trabalham com backend separado

**Por que NÃO usar Serverless (Lambda):**
- Vendor lock-in (AWS)
- Cold start impacta UX do usuário
- Debugging mais complexo
- Custo imprevisível em picos
- Mão de obra especializada em serverless é mais escassa no Brasil

**Custo:** $0 de infraestrutura extra (apenas o servidor)
**Mão de obra:** Muitos devs Node.js no Brasil trabalham com monolitos modulares

---

## ADR-002: Fastify sobre Express

**Status:** Aprovado

**Contexto:** Express é o padrão histórico no Node.js, mas Fastify oferece 2x mais performance, schema nativo (Zod), TypeScript-first, e ecossistema maduro.

**Decisão:** Fastify 5.x para toda a API REST.

```
Fastify vantagens:
├── 2x mais req/s que Express
├── Esquema de validação nativo (Zod)
├── TypeScript-first (types inferidos automaticamente)
├── Plugin system maduro
├── Logging nativo (Pino) — essencial para debug
└── Serialização automática (mais rápido que JSON.stringify)
```

**Custo:** $0 (open source)
**Mão de obra:** Curva de aprendizado baixa para quem já usa Express. No Brasil, a transição Express → Fastify está acelerando.

---

## ADR-003: TypeScript em Toda a Stack

**Status:** Aprovado

**Contexto:** TypeScript é o padrão da indústria. No Brasil, é dominante. A ausência de tipos gera bugs que custam caro em uma startup com equipe enxuta.

**Decisão:** 100% TypeScript, strict mode.

```json
// tsconfig.json — configuração gold-level
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noPropertyAccessFromIndexSignature": true,
    "forceConsistentCasingInFileNames": true,
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "paths": {
      "@modules/*": ["./src/modules/*"],
      "@shared/*": ["./src/shared/*"]
    }
  }
}
```

**Custo:** $0
**Mão de obra:** 80%+ dos devs Node.js no Brasil usam TypeScript

---

## ADR-004: PostgreSQL + Prisma (ORM)

**Status:** Aprovado

**Contexto:** PostgreSQL é o banco mais versátil, maduro e com melhor custo-benefício. Prisma é o ORM mais produtivo do ecossistema Node.js.

**Decisão:** PostgreSQL 16 + Prisma 6x.

```
Prisma vantagens:
├── Type-safe database acesso (types gerados do schema)
├── Migrations declarativas
├── Studio (UI para ver dados) — essencial para dev
├── Relacionamentos type-safe
└── Suporte a JSON, arrays, índices, views

PostgreSQL vantagens:
├── JSONB para dados semi-estruturados
├── Row-Level Security (multi-tenancy sem custo)
├── Materialized Views (CQRS leve)
├── GIN indexes (skills, labels)
├── Extensões (pg_stat_statements, uuid-ossp)
└── 0 de custo de licença
```

**Schema por Bounded Context:**

```prisma
// schema.prisma — estrutura profissional

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// --- Shared ---
model Tenant {
  id        String   @id @default(uuid())
  nome      String
  slug      String   @unique
  createdAt DateTime @default(now())
}

// --- Projetos Context ---
model Project {
  id            String   @id @default(uuid()) @db.Uuid
  tenantId      String   @db.Uuid
  nome          String   @db.VarChar(200)
  clienteId     String?  @db.Uuid
  tipo          ProjectType
  status        ProjectStatus @default(PLANEJADO)
  budgetHoras   Decimal?  @db.Decimal(10, 2)
  budgetCusto   Decimal?  @db.Decimal(12, 2)
  receitaPrevista Decimal? @db.Decimal(12, 2)
  margemTarget  Decimal   @default(35) @db.Decimal(5, 2)
  dataInicio    DateTime
  dataFim       DateTime?
  criadoEm      DateTime  @default(now())
  atualizadoEm  DateTime  @updatedAt

  tasks       Task[]
  sprints     Sprint[]
  allocations Allocation[]
  timeEntries TimeEntry[]
  margins     MarginSnapshot[]

  @@index([tenantId, status])
  @@index([tenantId, clienteId])
  @@schema("projetos")
}

// --- Timesheet Context ---
model TimeEntry {
  id        String        @id @default(uuid()) @db.Uuid
  tenantId  String        @db.Uuid
  pessoaId  String        @db.Uuid
  projetoId String        @db.Uuid
  tarefaId  String?       @db.Uuid
  data      DateTime      @db.Date
  horas     Decimal       @db.Decimal(5, 2)
  tipo      TimeEntryType
  status    TimeEntryStatus @default(PENDENTE)
  aprovadoPor String?     @db.Uuid
  dataAprovacao DateTime?
  criadoEm  DateTime      @default(now())

  @@index([tenantId, pessoaId, data])
  @@index([tenantId, projetoId])
  @@index([tenantId, status])
  @@schema("timesheet")
}

// --- Financial Context ---
model MarginSnapshot {
  id                  String       @id @default(uuid()) @db.Uuid
  tenantId            String       @db.Uuid
  projetoId           String       @db.Uuid
  data                DateTime     @db.Date
  receitaReconhecida  Decimal      @db.Decimal(12, 2)
  custoReal           Decimal      @db.Decimal(12, 2)
  margemPercentual    Decimal      @db.Decimal(5, 2)
  status              MarginStatus
  totalHorasFaturaveis Decimal     @db.Decimal(10, 2)
  totalHorasNaoFaturaveis Decimal  @db.Decimal(10, 2)
  criadoEm            DateTime     @default(now())

  @@index([tenantId, projetoId, data])
  @@schema("financeiro")
}
```

**Custo:** PostgreSQL Railway plugin: ~$5/mês (1GB RAM, 10GB SSD)
**Mão de obra:** Prisma é o ORM mais popular entre devs Node.js no Brasil. PostgreSQL é padrão da indústria.

---

## ADR-005: REST-first com tRPC Opcional

**Status:** Aprovado — substitui ADR anterior (GraphQL + REST)

**Contexto:** GraphQL adiciona complexidade operacional (resolvers aninhados, N+1, cache, schema stitching) que uma startup bootstrap não precisa. REST é mais simples, mais barato de manter, e tem ferramental maduro.

**Decisão:** REST como padrão com Fastify. tRPC como camada opcional para queries complexas.

```
REST:
├── Endpoints simples, sem nested resolvers
├── Cache HTTP nativo (CDN, browser cache)
├── OpenAPI documentation automática (Fastify Swagger)
├── Versionamento por URL (/v1/, /v2/)
└── Ferramental maduro (Insomnia, Postman, curl)

tRPC (quando usar):
├── Queries com muitos filtros/joins (dashboard)
├── Evita overfetch/underfetch em telas complexas
├── Type-safe end-to-end (zero runtime errors de API)
└── Usado APENAS para queries de leitura complexas
```

**Fastify com Swagger automático:**

```typescript
import Fastify from 'fastify'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import { z } from 'zod'
import { zodToJsonSchema } from 'zod-to-json-schema'

const app = Fastify({ logger: true })

await app.register(fastifySwagger, {
  openapi: {
    info: { title: 'Consulting Platform API', version: '1.0.0' }
  }
})

// Schemas com Zod — uma fonte de verdade
const CreateProjectSchema = z.object({
  nome: z.string().min(3).max(200),
  tipo: z.enum(['time_materials', 'fixed_price', 'retainer']),
  margemTarget: z.number().min(0).max(100).default(35)
})

app.post('/v1/projects', {
  schema: {
    body: zodToJsonSchema(CreateProjectSchema),
    response: {
      201: zodToJsonSchema(ProjectSchema)
    }
  },
  handler: async (request, reply) => {
    const data = CreateProjectSchema.parse(request.body)
    const project = await createProjectUseCase.execute(data)
    return reply.code(201).send(project)
  }
})
```

**Custo:** $0 — Fastify é open source
**Mão de obra:** REST é o padrão absoluto no Brasil. tRPC é fácil de aprender para quem conhece TypeScript.

---

## ADR-006: CQRS Leve com Materialized Views (não Event Sourcing)

**Status:** Aprovado

**Contexto:** Event Sourcing é caro (armazenamento, reconstrução de estado, complexidade operacional). Para uma startup bootstrap, o custo supera o benefício. Precisamos de CQRS apenas para a margem em tempo real — o diferencial competitivo.

**Decisão:** CQRS apenas para margem. Sem Event Sourcing.

```
Fluxo CQRS da Margem:

Command Side (escrita):
  TimeEntry.create() 
    → DomainEvent: TimeEntryCreated
    → Handler: MarginCalculator
    → Atualiza materialized view margin_snapshot

Query Side (leitura):
  Dashboard consulta margin_snapshot
    → Query rápida (< 10ms)
    → Sem recalculo no momento da leitura

Materialized View:
  CREATE MATERIALIZED VIEW margin_snapshot AS
  SELECT 
    p.id AS project_id,
    p.tenant_id,
    CURRENT_DATE AS data,
    COALESCE(SUM(CASE WHEN te.tipo = 'faturavel' 
      THEN te.horas * c.taxa_horaria ELSE 0 END), 0) AS receita_reconhecida,
    COALESCE(SUM(te.horas * pe.custo_hora), 0) AS custo_real,
    CASE WHEN SUM(CASE WHEN te.tipo = 'faturavel' 
      THEN te.horas * c.taxa_horaria ELSE 0 END) > 0
      THEN ROUND(
        ((SUM(CASE WHEN te.tipo = 'faturavel' 
          THEN te.horas * c.taxa_horaria ELSE 0 END) 
          - SUM(te.horas * pe.custo_hora)) 
        / SUM(CASE WHEN te.tipo = 'faturavel' 
          THEN te.horas * c.taxa_horaria ELSE 0 END) * 100)::numeric, 2)
      ELSE 0
    END AS margem_percentual
  FROM projetos.project p
  LEFT JOIN timesheet.time_entry te ON te.projeto_id = p.id
  LEFT JOIN alocacao.pessoa pe ON pe.id = te.pessoa_id
  LEFT JOIN clientes.contract c ON c.project_id = p.id
  GROUP BY p.id, p.tenant_id;
```

**Por que NÃO Event Sourcing:**
- Armazenamento cresce O(n) por evento (caro)
- Reconstrução de estado é complexa
- Mercado brasileiro: poucos devs com experiência em Event Sourcing
- Para o MVP, o custo operacional não se justifica

**Por que NÃO eventual consistency longa:**
- A margem em tempo real é nosso diferencial
- Usamos REFRESH MATERIALIZED VIEW CONCURRENTLY após cada aprovação
- Latência máxima: ~500ms (aceitável para o caso de uso)

**Custo:** $0 extra (PostgreSQL materialized views já inclusas no banco)
**Mão de obra:** SQL avançado é skill comum no Brasil. CQRS com MV é simples de manter.

---

## ADR-007: Domain Events In-Process (BullMQ só quando necessário)

**Status:** Aprovado

**Contexto:** Event bus distribuído (RabbitMQ, Kafka) adiciona complexidade operacional que uma startup bootstrap não precisa. Para o MVP, eventos em processo resolvem 90% dos casos.

**Decisão:** Event bus in-process (EventEmitter) como padrão. BullMQ + Redis APENAS para jobs pesados.

```
Arquitetura de Eventos:

Nível 1 — In-Process (síncrono/assíncrono):
  ├── DomainEventEmitter (em memória)
  ├── Handlers registrados na inicialização
  ├── Latência: < 1ms
  ├── Transacional: se handler falha, transação rollback
  └── Ideal para: margin recalculation, availability update

Nível 2 — BullMQ (assíncrono, resiliente):
  ├── Fila Redis para jobs pesados
  ├── Retry automático com backoff
  ├── Rate limiting integrado
  ├── UI de monitoramento (Bull Board)
  └── Ideal para: AI copilot queries, email notifications
```

```typescript
// Event Bus In-Process — simples e eficaz
export class DomainEventBus {
  private handlers = new Map<string, Function[]>()

  register(eventName: string, handler: Function) {
    const handlers = this.handlers.get(eventName) || []
    handlers.push(handler)
    this.handlers.set(eventName, handlers)
  }

  async publish(event: DomainEvent) {
    const handlers = this.handlers.get(event.constructor.name) || []
    await Promise.all(handlers.map(h => h(event)))
  }
}

// BullMQ — apenas para jobs pesados
import { Queue, Worker } from 'bullmq'

const copilotQueue = new Queue('copilot-queue', { 
  connection: { host: 'localhost', port: 6379 } 
})

// Worker processa com rate limit para controlar custo de LLM
const worker = new Worker('copilot-queue', async job => {
  const { question, tenantId } = job.data
  return await copilotService.answer(question, tenantId)
}, {
  connection: { host: 'localhost', port: 6379 },
  limiter: { max: 10, duration: 1000 } // 10 req/s max
})
```

**Por que uma fila dedicada para IA:**
- LLM calls são caras (US$ 0.01-0.03 por chamada)
- Com fila, podemos rate-limit, retry, e controlar custo
- Garantimos que o sistema não paralisa se a API da OpenAI estiver lenta
- Cache de respostas no Redis (deduplicação por hash da pergunta)

**Custo:** $0 (in-process) + ~$5/mês (Redis na Upstash, tier free-50mb)
**Mão de obra:** BullMQ é padrão no ecossistema Node.js brasileiro

---

## ADR-008: Railway como Plataforma de Deploy (simplicidade máxima)

**Status:** Aprovado

**Contexto:** O desenvolvedor já usa Railway como padrão em todos os projetos. Railway oferece a experiência mais simples de deploy (git push, sem DevOps). Para uma startup bootstrap solo ou time muito enxuto, simplicidade de deploy é prioridade sobre flexibilidade de infra.

**Decisão:** Railway como plataforma principal de deploy para o MVP.

```
Comparação de Custos Mensais (MVP):

                    AWS (ECS + RDS)    DigitalOcean       Railway
Servidor (API)      ~$35               ~$24              ~$10* (nixpacks)
PostgreSQL          ~$30 (RDS)         ~$15 (Managed)    ~$5 (Built-in)
Redis               ~$20 (ElastiCache) ~$5 (Upstash)     ~$5 (Built-in)
Load Balancer       ~$20                $0                $0 (Built-in)
Domínio + SSL       ~$0                 $0                $0 (Built-in)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total               ~$105/mês          ~$44/mês          ~$20/mês

* Railway cobra por uso (CPU + memória). Estimativa para MVP leve.
  ��� Railway Developer: $5/mês ($5 de crédito incluso)
  ├── Postgres plugin: $5/mês (1GB)
  ├── Redis plugin: $5/mês (256MB)
  └── Container API: ~$5/mês em uso (Node.js leve)

  Plano mais indicado: Team ($19/user/mês) ou Pro ($99/mês)
  Para MVP inicial, Developer Plan com $5/mês já roda o básico.
```

**Justificativa:**
- **Nixpacks**: Railway detecta Node.js automaticamente — sem Dockerfile necessário para o MVP
- **Git push deploy**: conecta GitHub, faz deploy automático
- **Built-in PostgreSQL + Redis**: plugins nativos, sem configurar URI
- **SSL + Domínio automáticos**: sem configurar certificado
- **Ambiente de Preview**: Railway cria ambientes para cada PR (útil para code review)
- **Simplicidade máxima**: ideal para desenvolvedor solo — zero DevOps

**Ressalvas:**
- Railway tem menos regiões de data center que DO/AWS
- Para escala grande (+100 tenants ativos), pode valer migrar para DO ou AWS
- Railway é mais vendor lock-in que DO (nixpacks vs Docker padrão)

**Mitigação de lock-in:**
- Usar Dockerfile desde o início (evita depender do nixpacks)
- Usar variáveis de ambiente para configuração (12-factor app)
- Se precisar migrar, o Dockerfile + env vars funcionam em qualquer plataforma

**Mão de obra:** Railway está crescendo no Brasil. A curva de aprendizado é a menor possível — qualquer dev que sabe git consegue fazer deploy. Para quem já usa Railway (como é o caso), a escolha é natural.

---

## ADR-009: Monorepo com Turborepo

**Status:** Aprovado

**Contexto:** Múltiplos repositórios (frontend, backend, mobile) aumentam complexidade de CI/CD, code review, e gerenciamento de dependências.

**Decisão:** Monorepo com Turborepo + pnpm.

```
consult-platform/
├── apps/
│   ├── web/              # React SPA
│   ├── mobile/           # React Native (futuro)
│   └── api/              # Fastify backend
├── packages/
│   ├── shared-types/     # Interfaces, DTOs, Enums
│   ├── shared-validation/ # Zod schemas (DRY)
│   └── shared-utils/     # Helpers, formatters
├── tooling/
│   ├── eslint/           # Config compartilhada
│   ├── tsconfig/         # Base tsconfig
│   └── prettier/         # Formatação
└── turbo.json            # Pipeline config

Benefícios:
├── Um comando: `pnpm dev` → roda tudo
├── Tipos compartilhados entre frontend e backend
├── Zod schemas no backend → tipos no frontend automático
├── CI/CD unificado (1 pipeline)
├── Code review no mesmo PR (api + web juntos)
└── Turborepo caching: build 60% mais rápido
```

**Custo:** $0
**Mão de obra:** Turborepo é padrão no ecossistema React/Node.js brasileiro

---

## ADR-010: Zod como Fonte Única de Verdade

**Status:** Aprovado

**Contexto:** Validação duplicada (backend + frontend) gera divergência. Cada schema precisa ser mantido em dois lugares.

**Decisão:** Zod como camada de validação única, compartilhada entre backend e frontend.

```
Fluxo de Validação:

packages/shared-validation/
├── schemas/
│   ├── project.ts
│   ├── task.ts
│   ├── time-entry.ts
│   ├── person.ts
│   └── allocation.ts
└── index.ts (exports)

Backend (Fastify):
  import { CreateProjectSchema } from '@consult/shared-validation'
  const data = CreateProjectSchema.parse(req.body) // valida + type inference

Frontend (React):
  import { CreateProjectSchema } from '@consult/shared-validation'
  const result = CreateProjectSchema.safeParse(formData) // valida + errors

OpenAPI (automático):
  import { zodToJsonSchema } from 'zod-to-json-schema'
  → Gera OpenAPI spec para Swagger

Banco (Prisma):
  → Zod + Prisma têm schemas separados, mas mantidos em sync
  → Teste automatizado: valida se Zod schema é compatível com Prisma schema
```

**Vantagem financeira:** Menos bugs de validação → menos horas de debug → menor custo de desenvolvimento.
**Mão de obra:** Zod é padrão no ecossistema TypeScript brasileiro.

---

## ADR-011: AI Copilot com Cache Agressivo e Rate Limit

**Status:** Aprovado

**Contexto:** LLM API custa US$ 0.01-0.03 por chamada. Em uma startup bootstrap, 1.000 chamadas/dia = US$ 10-30/dia = US$ 300-900/mês. Isso inviabiliza o produto se não for controlado.

**Decisão:** RAG com cache + rate limiting + modelo mais barato.

```
Estratégia de Custo de IA:

1. Cache de Respostas (Redis):
   - Hash da pergunta + tenant = chave
   - TTL: 5 min para perguntas analíticas
   - TTL: 1h para perguntas de contexto geral
   - Hit rate esperado: 40-60%
   - Economia: US$ 120-540/mês

2. Rate Limit por Tenant:
   - Free tier: 10 perguntas/dia
   - Plano básico: 50 perguntas/dia
   - Plano pro: 500 perguntas/dia
   - Excedente: US$ 0.02/pergunta (ou bloqueia)

3. Modelo Otimizado:
   - GPT-4o-mini: US$ 0.00015/1K input tokens (vs US$ 0.0025 do GPT-4o)
   - Usa GPT-4o-mini para 90% das perguntas
   - Usa GPT-4o apenas para análises complexas
   - Redução de 90% no custo de LLM

4. RAG com Contexto Mínimo:
   - Não manda o banco inteiro
   - Query builder extrai apenas dados relevantes
   - Contexto médio: 2-5 KB por pergunta (vs 50-100 KB sem otimização)

Custo Projetado:
  ├── Sem otimização: US$ 900/mês
  ├── Com otimização: US$ 80/mês
  └── Economia: ~90%
```

```typescript
// Serviço de IA com cache e rate limit
export class CopilotService {
  constructor(
    private cache: RedisCache,
    private llm: LLMClient,
    private rateLimit: RateLimitService
  ) {}

  async ask(question: string, tenantId: string, plan: string): Promise<CopilotResponse> {
    // 1. Rate limit check
    const allowed = await this.rateLimit.check(tenantId, plan)
    if (!allowed) throw new AppError('RATE_LIMIT_EXCEEDED', 'Limite de perguntas excedido')

    // 2. Cache check (hash normalized)
    const cacheKey = this.buildCacheKey(question, tenantId)
    const cached = await this.cache.get(cacheKey)
    if (cached) return JSON.parse(cached)

    // 3. Build context (RAG)
    const intent = await this.classifyIntent(question)
    const data = await this.queryBuilder.build(intent, tenantId)
    const context = this.formatContext(data)

    // 4. LLM call (modelo mais barato)
    const response = await this.llm.ask({
      question,
      context,
      model: 'gpt-4o-mini', // default
      maxTokens: 500
    })

    // 5. Cache response
    await this.cache.set(cacheKey, JSON.stringify(response), { ttl: 300 })

    return response
  }
}
```

**Custo real do AI Copilot no MVP:** ~US$ 80/mês para 100 tenants ativos
**Mão de obra:** LangChain + OpenAI API são padrão no mercado brasileiro de IA

---

## ADR-012: GitHub Actions + Railway Deploy (CI/CD Mais Simples)

**Status:** Aprovado

**Contexto:** CI/CD complexo (Jenkins, GitLab CI, ArgoCD) é caro e requer especialista. Startup bootstrap precisa de algo que funcione com 1 arquivo de config.

**Decisão:** GitHub Actions + Railway (GitHub Integration ou Railway CLI).

```yaml
# .github/workflows/deploy.yml — Railway deploy
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'

      - run: pnpm install
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # Opção 1 — Railway CLI (simples, sem Docker)
      - name: Railway Deploy
        uses: bervProject/railway-deploy-action@v1
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          service: api

      # Opção 2 — Dockerfile (recomendado para consistência)
      # Railway usa Dockerfile se existir, senão usa nixpacks
      # Basta fazer git push para o branch conectado ao Railway
      # O deploy automático via GitHub Integration é mais simples ainda
```

**Custo:** $0 (GitHub Actions free tier) + Railway Developer Plan ($5/mês com $5 de crédito)
**Mão de obra:** Railway é extremamente simples — git push e pronto. GitHub Actions é padrão no Brasil.

---

## ADR-013: Zod + Prisma como Única Stack de Validação/Dados (sem TypeORM, MikroORM)

**Status:** Aprovado

**Contexto:** Existem várias opções de ORM e validação no mercado. Manter múltiplas ferramentas aumenta o custo cognitivo do time.

**Decisão:** Prisma para banco + Zod para validação = stack única.

```
Stack de Dados Definitiva:

├── Prisma 6x → Mapeamento objeto-relacional
│   ├── Schema declarativo
│   ├── Migrations automáticas
│   ├── Studio para debug
│   └── Type-safe queries

├── Zod 3.x → Validação e parsing
│   ├── Schemas compartilhados (monorepo)
│   ├── Inferência de tipos automática
│   ├── Parsing em runtime (segurança)
│   └── Integração com OpenAPI (zod-to-json-schema)

└── PG bossa nova
    ├── Raw SQL apenas para reports complexos
    ├── Materialized views
    └── Índices customizados (GIN para arrays/skills)
```

**Por que NÃO TypeORM ou MikroORM:**
- TypeORM tem issues históricas de performance e manutenção
- MikroORM tem menos adoção no Brasil
- Prisma domina o mercado Node.js brasileiro atualmente

**Custo:** $0
**Mão de obra:** Prisma é o ORM mais popular entre devs Node.js no Brasil (2024/2025)

---

## ADR-014: Testes com Vitest (não Jest)

**Status:** Aprovado

**Contexto:** Jest é o padrão histórico, mas Vitest é mais rápido, compatível com ESM nativamente, e tem integração melhor com TypeScript.

**Decisão:** Vitest para testes unitários + de integração.

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80
      }
    }
  }
})
```

**Custo:** $0
**Mão de obra:** Vitest é amplamente adotado no Brasil (migração Jest → Vitest é tendência forte)

---

# Matriz de Decisões Consolidadas

| Decisão | Opção Rejeitada | Custo/Mês | Mão de Obra BR |
|---|---|---|---|
| **Modular Monolith** | Microsserviços | $0 | Excelente |
| **Fastify** | Express, NestJS | $0 | Excelente |
| **REST + tRPC** | GraphQL puro | $0 | Excelente |
| **PostgreSQL + Prisma** | MySQL, MongoDB | $15/mês | Excelente |
| **Railway** | AWS, GCP, DigitalOcean | ~$20-35/mês | Excelente (quem usa Railway) |
| **Turborepo + pnpm** | Nx, múltiplos repos | $0 | Excelente |
| **BullMQ** | RabbitMQ, Kafka | $5/mês | Excelente |
| **In-process events** | Kafka, Pulsar | $0 | Excelente |
| **Zod + Prisma** | TypeORM, MikroORM | $0 | Excelente |
| **Vitest** | Jest, Mocha | $0 | Excelente |
| **GitHub Actions** | Jenkins, CircleCI | $0 | Excelente |
| **GPT-4o-mini + cache** | GPT-4o sem cache | ~$80/mês | Excelente |

**Custo total de infraestrutura (MVP): ~US$ 25-35/mês**
**Equipe mínima: 2 devs sênior + 1 dev pleno**

---

# Perfil do Profissional que Você Precisa Contratar no Brasil

Para esta stack, o perfil ideal existe em abundância no mercado brasileiro:

```
Vaga: Desenvolvedor(a) Node.js Sênior

Requisitos:
├── TypeScript (strict mode) — 3+ anos
├── Node.js (Fastify ou Express) — 3+ anos
├── PostgreSQL — 2+ anos
├── React + Tailwind — 2+ anos
├── Prisma (ORM) — 1+ ano
└── Clean Architecture / DDD — desejável

Salário médio Brasil (CLT):
├── Sênior: R$ 14k-20k/mês
├── Pleno: R$ 9k-14k/mês
└── Júnior: R$ 5k-8k/mês

Disponibilidade:
├── Sênior Node.js: ALTA (stack mais comum do Brasil)
├── Sênior React: ALTÍSSIMA
├── Sênior PostgreSQL: ALTA
└── Sênior Prisma: MÉDIA-ALTA (crescente)
```

---

# Por que Esta Arquitetura é "Gold Level" para Bootstrap

```
Critério                    │ Atende?
────────────────────────────┼────────
Clean Architecture / DDD    │ SIM — módulos com boundaries
Type-safe (end-to-end)      │ SIM — Zod + Prisma + TypeScript
Testável                    │ SIM — Vitest, 80% coverage target
Event-driven (desacoplado)  │ SIM — Domain Events in-process + BullMQ
CQRS (onde importa)         │ SIM — Materialized views para margem
Multi-tenant seguro         │ SIM — RLS + JWT + RBAC
Escalável (vertical)        │ SIM — DO App Platform escala com 1 clique
Escalável (horizontal)      │ SIM — Modular Monolith → serviços extraíveis
IA integrada                │ SIM — RAG + cache + rate limit
Baixo custo operacional     │ SIM — ~US$ 144/mês
Fácil de contratar no BR    │ SIM — Stack dominante no Brasil
Sem vendor lock-in          │ SIM — Tudo open source, cloud-agnostic
```

---

# Custo Total Projetado (12 meses)

```
Infraestrutura:
├── Railway (API + Worker):      $120  (~$10/mês)
├── Railway PostgreSQL:          $60   ($5/mês)
├── Railway Redis:               $60   ($5/mês)
├── Sentry (monitoring, free):   $0
└── Domínio + email:             $60   ($5/mês)
                             ─────────
    Total infra:                 $300/ano

Ferramentas:
├── GitHub (free):               $0
├── Railway Developer Plan:      $60   ($5/mês, inclui $5 crédito)
├── OpenAI API (AI Copilot):     $960  (~$80/mês)
├── Sentry (free):               $0
└── Figma (educacional):         $0
                             ─────────
    Total ferramentas:          $1.020/ano

Equipe Mínima (CLT):
├── 2 devs sênior:               R$ 408k/ano (~R$ 17k cada)
├── 1 dev pleno:                  R$ 144k/ano (~R$ 12k)
└── Total equipe:                R$ 552k/ano (~US$ 110k)

---

## Economia com Railway vs AWS

```
AWS equivalente:              ~US$ 105/mês
DigitalOcean:                 ~US$ 44/mês
Railway (MVP):                ~US$ 25-35/mês

Economia Railway vs AWS:      ~US$ 960/ano
Economia Railway vs DO:       ~US$ 228/ano
```

**Vantagem adicional:** Railway gerencia SSL, domínio, PostgreSQL e Redis como plugins — zero configuração manual. Para um desenvolvedor solo, isso vale mais que a economia financeira.
```

---

*Revisão de arquitetura concluída. As ADRs originais foram mantidas onde faziam sentido, ajustadas onde o custo ou o mercado brasileiro exigiam mudança, e substituídas onde a decisão inicial não era adequada para uma startup bootstrap.*
