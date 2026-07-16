# Plataforma de Gestão para Consultorias de TI

**Status:** Definição de Produto Completa  
**Stack Final:** Node.js 22 + Fastify 5.x + TypeScript + React 19 + Prisma 6.x + PostgreSQL 16 + Railway  
**Custo Infra MVP:** ~$25-35/mês (Railway Developer/Team Plan + plugins)  
**Público:** Consultorias de TI de 20-200 pessoas  

---

## Documentos do Projeto

| Documento | Descrição | Status |
|---|---|---|
| [`pesquisa-mercado.md`](./pesquisa-mercado.md) | Pesquisa completa de 19 ferramentas (9 PM + 10 PSA) + Benchmark de 10 consultorias globais + Matrizes comparativas + Análise de 8 gaps de mercado + Funcionalidades inovadoras 10x Better | ✅ |
| [`mvp-definition.md`](./mvp-definition.md) | Definição do MVP: 3 pilares (Projetos + Timesheet/Margem + Alocação) + 2 diferenciais competitivos + 38 user stories + Roadmap 22 semanas + Arquitetura + Modelo de dados + Diferenciais | ✅ |
| [`spec-driven-development.md`](./spec-driven-development.md) | SDD completo: JSON Schema (7 entidades), OpenAPI 3.0 (30+ endpoints), GraphQL Schema, State Machines (4 entidades), AsyncAPI Events (12), 31 Business Rules, RBAC, 15 Gherkin cenários, 7 ADRs, Performance/Security/Error specs | ✅ |
| [`architecture-review.md`](./architecture-review.md) | Revisão profissional das ADRs para startup bootstrap + Mercado BR: 14 ADRs revisitados, custos comparados (DO vs AWS), perfil de contratação Brasil, stack final justificada | ✅ |
| [`python-tradeoff-analysis.md`](./python-tradeoff-analysis.md) | Análise de tradeoff: Python+FastAPI vs Node.js+TypeScript — matriz ponderada, 6 dimensões, recomendação final | ✅ |

---

## Stack Final

```
Frontend:      React 19 + TypeScript 5.x + Tailwind 4 + shadcn/ui
Mobile:        React Native 0.76+ (futuro)
API:           Fastify 5.x (REST-first) + tRPC (queries complexas)
Backend:       Node.js 22 + TypeScript (strict mode)
ORM:           Prisma 6.x
Database:      PostgreSQL 16 (schema per bounded context)
Cache/Queue:   Redis Upstash + BullMQ
AI:            LangChain + GPT-4o-mini + Cache + Rate Limit
Auth:          Auth0
Infra:         Railway (nixpacks + Docker)
CI/CD:         GitHub Actions + Docker
Monorepo:      Turborepo + pnpm
Validação:     Zod (compartilhado front/back)
Testes:        Vitest
```

## Stack Rejeitada (e Por Quê)

| Opção | Motivo da Rejeição |
|---|---|
| **Microsserviços** | Complexidade operacional inviável para startup bootstrap + pouca mão de obra BR |
| **GraphQL puro** | Custo de manutenção alto, cache complexo, schema stitching |
| **Event Sourcing** | Armazenamento caro, reconstrução complexa, devs BR raros |
| **Kafka** | Overkill para MVP — BullMQ resolve |
| **AWS** | Railway é 5x mais barato para o MVP, simplicidade máxima de deploy |
| **Python + FastAPI** | Duas linguagens no time (TS front + Python back), type safety só runtime, SQLAlchemy menos produtivo que Prisma |
| **Serverless (Lambda)** | Vendor lock-in, cold start, custo imprevisível |

## Diferenciais Competitivos

1. **Triângulo Integrado:** Projetos + Financeiro + Pessoas no mesmo modelo de dados. Margem atualizada a cada hora lançada. Nenhum concorrente faz de forma nativa.
2. **Copiloto de IA com Dados Reais:** RAG sobre dados da plataforma. Perguntas em linguagem natural com respostas baseadas em dados reais, não alucinação.

## Custo do MVP

| Item | Custo |
|---|---|
| Railway Developer Plan | $5/mês ($5 crédito incluso) |
| Railway PostgreSQL plugin | $5/mês |
| Railway Redis plugin | $5/mês |
| Container API (Node.js) | ~$5-10/mês em uso |
| Domínio + Email | $5/mês |
| OpenAI API (com cache) | ~$80/mês |
| **Total infra** | **~$25-35/mês** |
| **Equipe mínima (CLT BR)** | **2 sênior + 1 pleno = ~R$ 46k/mês** |

---

*Documentos gerados em Julho 2026. Baseados em pesquisa de 19 ferramentas, 10 consultorias globais, e análise de mercado brasileiro.*
