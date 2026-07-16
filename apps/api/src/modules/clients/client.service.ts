import { createClientSchema } from '@consult/shared-schemas'
import { clientRepository } from './client.repository.js'
import { prisma } from '../../lib/prisma.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const clientService = {
  async create(input: unknown) {
    const data = createClientSchema.parse(input)
    return clientRepository.create({ ...data, tenantId: DEFAULT_TENANT })
  },

  async list() {
    return clientRepository.findMany()
  },

  async getConsolidated(clientId: string) {
    const client = await clientRepository.findById(clientId)
    if (!client) throw new AppError('NOT_FOUND', 'Cliente não encontrado', 404)

    const projects = await prisma.project.findMany({
      where: { clientId },
      select: {
        id: true,
        nome: true,
        status: true,
        receitaPrevista: true,
        budgetCusto: true,
        _count: { select: { tasks: true } },
      },
    })

    const timeEntries = await prisma.timeEntry.findMany({
      where: { project: { clientId } },
      select: { horas: true, tipo: true, status: true },
    })

    const totalHorasFaturaveis = timeEntries
      .filter((e) => e.tipo === 'faturavel')
      .reduce((sum, e) => sum + Number(e.horas), 0)
    const totalHorasNaoFaturaveis = timeEntries
      .filter((e) => e.tipo === 'nao_faturavel')
      .reduce((sum, e) => sum + Number(e.horas), 0)

    return {
      client,
      resumo: {
        totalProjetos: projects.length,
        totalHorasFaturaveis,
        totalHorasNaoFaturaveis,
      },
      projetos: projects,
    }
  },
}