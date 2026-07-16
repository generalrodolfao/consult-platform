import { prisma } from '../../lib/prisma.js'
import { AppError } from '../../shared/errors.js'

export const marginService = {
  async calculateProjectMargin(projectId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } })
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)

    const entries = await prisma.timeEntry.findMany({
      where: { projetoId: projectId, status: 'aprovado' },
      include: { person: true },
    })

    const contract = await prisma.contract.findFirst({
      where: { project: { id: projectId } },
    })
    const taxaHoraria = contract?.taxaHoraria ? Number(contract.taxaHoraria) : 0

    const faturavelEntries = entries.filter((e) => e.tipo === 'faturavel')
    const naoFaturavelEntries = entries.filter(
      (e) => e.tipo === 'nao_faturavel',
    )

    const totalHorasFaturaveis = faturavelEntries.reduce(
      (sum, e) => sum + Number(e.horas),
      0,
    )
    const totalHorasNaoFaturaveis = naoFaturavelEntries.reduce(
      (sum, e) => sum + Number(e.horas),
      0,
    )

    let receitaReconhecida: number
    if (project.tipo === 'time_materials') {
      receitaReconhecida = totalHorasFaturaveis * taxaHoraria
    } else {
      const receitaPrevista = project.receitaPrevista
        ? Number(project.receitaPrevista)
        : 0
      const budgetHoras = project.budgetHoras ? Number(project.budgetHoras) : 0
      const progresso = budgetHoras > 0 ? totalHorasFaturaveis / budgetHoras : 0
      receitaReconhecida = receitaPrevista * progresso
    }

    const custoReal = entries.reduce(
      (sum, e) => sum + Number(e.horas) * Number(e.person.custoHora),
      0,
    )

    const margemPercentual =
      receitaReconhecida > 0
        ? ((receitaReconhecida - custoReal) / receitaReconhecida) * 100
        : 0

    const margemTarget = Number(project.margemTarget)
    const status =
      margemPercentual >= margemTarget
        ? ('verde' as const)
        : margemPercentual >= margemTarget * 0.5
          ? ('amarelo' as const)
          : ('vermelho' as const)

    const result = {
      projectId,
      receitaReconhecida: Math.round(receitaReconhecida * 100) / 100,
      custoReal: Math.round(custoReal * 100) / 100,
      margemPercentual: Math.round(margemPercentual * 100) / 100,
      margemTarget,
      status,
      totalHorasFaturaveis,
      totalHorasNaoFaturaveis,
    }

    await prisma.marginSnapshot.create({
      data: {
        tenantId: project.tenantId,
        projetoId: projectId,
        data: new Date(),
        receitaReconhecida: result.receitaReconhecida,
        custoReal: result.custoReal,
        margemPercentual: result.margemPercentual,
        status,
        totalHorasFaturaveis,
        totalHorasNaoFaturaveis,
      },
    })

    return result
  },

  async getMarginHistory(projectId: string, limit = 30) {
    return prisma.marginSnapshot.findMany({
      where: { projetoId: projectId },
      orderBy: { data: 'desc' },
      take: Math.min(limit, 100),
    })
  },
}