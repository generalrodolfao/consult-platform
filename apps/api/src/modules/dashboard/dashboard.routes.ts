import type { FastifyInstance } from 'fastify'
import { prisma } from '../../lib/prisma.js'

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/v1/dashboard/executive', async (_req, reply) => {
    const [projects, people, timeEntries, pendingEntries, alocadas] = await Promise.all([
      prisma.project.findMany({ where: { status: 'ativo' } }),
      prisma.person.findMany({ where: { ativo: true } }),
      prisma.timeEntry.findMany({
        where: { status: 'aprovado' },
        include: { person: true, project: true },
      }),
      prisma.timeEntry.count({ where: { status: 'pendente' } }),
      prisma.allocation.findMany({
        where: { dataInicio: { lte: new Date() }, dataFim: { gte: new Date() } },
        distinct: ['pessoaId'],
      }),
    ])

    const totalHorasFaturaveis = timeEntries
      .filter((e) => e.tipo === 'faturavel')
      .reduce((sum, e) => sum + Number(e.horas), 0)

    const totalHorasNaoFaturaveis = timeEntries
      .filter((e) => e.tipo === 'nao_faturavel')
      .reduce((sum, e) => sum + Number(e.horas), 0)

    const custoTotal = timeEntries.reduce(
      (sum, e) => sum + Number(e.horas) * Number(e.person.custoHora),
      0,
    )

    const receitaTotal = timeEntries
      .filter((e) => e.tipo === 'faturavel')
      .reduce((sum, e) => {
        const taxa = Number(e.project?.receitaPrevista ?? 0) / (Number(e.project?.budgetHoras) || 1)
        return sum + Number(e.horas) * taxa
      }, 0)

    const margemConsolidada = receitaTotal > 0
      ? ((receitaTotal - custoTotal) / receitaTotal) * 100
      : 0

    const snapshots = await prisma.marginSnapshot.findMany({
      where: { status: 'vermelho' },
      select: { projetoId: true },
      distinct: ['projetoId'],
    })

    return reply.send({
      margemConsolidada: Math.round(margemConsolidada * 100) / 100,
      utilizationMedia: people.length > 0
        ? Math.round((alocadas.length / people.length) * 100)
        : 0,
      projetosEmRisco: snapshots.length,
      projetosAtivos: projects.length,
      receitaMes: receitaTotal,
      custoMes: custoTotal,
      horasFaturaveisMes: totalHorasFaturaveis,
      horasNaoFaturaveisMes: totalHorasNaoFaturaveis,
      benchAtual: people.length - alocadas.length,
      aprovacoesPendentes: pendingEntries,
    })
  })

  app.get<{ Params: { projectId: string } }>(
    '/v1/dashboard/project/:projectId',
    async (req, reply) => {
      const { projectId } = req.params

      const [project, entries, snapshots] = await Promise.all([
        prisma.project.findUnique({ where: { id: projectId } }),
        prisma.timeEntry.findMany({
          where: { projetoId: projectId },
          include: { person: true },
        }),
        prisma.marginSnapshot.findMany({
          where: { projetoId: projectId },
          orderBy: { data: 'desc' },
          take: 30,
        }),
      ])

      if (!project) return reply.code(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } })

      const horasPorPessoa = new Map<string, number>()
      for (const e of entries) {
        const nome = e.person.nome
        horasPorPessoa.set(nome, (horasPorPessoa.get(nome) ?? 0) + Number(e.horas))
      }

      return reply.send({
        project,
        totalHoras: entries.reduce((s, e) => s + Number(e.horas), 0),
        horasFaturaveis: entries.filter((e) => e.tipo === 'faturavel').reduce((s, e) => s + Number(e.horas), 0),
        horasNaoFaturaveis: entries.filter((e) => e.tipo === 'nao_faturavel').reduce((s, e) => s + Number(e.horas), 0),
        margemHistorico: snapshots,
        horasPorPessoa: Array.from(horasPorPessoa.entries()).map(([pessoa, horas]) => ({ pessoa, horas })),
      })
    },
  )
}