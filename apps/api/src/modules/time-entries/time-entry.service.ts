import { createTimeEntrySchema } from '@consult/shared-schemas'
import { timeEntryRepository } from './time-entry.repository.js'
import { projectRepository } from '../projects/project.repository.js'
import { personRepository } from '../people/person.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const timeEntryService = {
  async create(input: unknown) {
    const data = createTimeEntrySchema.parse(input)

    const [project, person] = await Promise.all([
      projectRepository.findById(data.projetoId),
      personRepository.findById(data.pessoaId),
    ])
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)
    if (!person) throw new AppError('NOT_FOUND', 'Pessoa não encontrada', 404)

    const { projetoId, tarefaId, ...rest } = data
    return timeEntryRepository.create({
      ...rest,
      ...(tarefaId ? { tarefaId } : {}),
      projectId: projetoId,
      tenantId: DEFAULT_TENANT,
    })
  },

  async list(filters: { projectId?: string; pessoaId?: string; status?: string }) {
    return timeEntryRepository.findMany(filters)
  },

  async approve(id: string, aprovadoPor?: string) {
    const entry = await timeEntryRepository.findById(id)
    if (!entry)
      throw new AppError('NOT_FOUND', 'Apontamento não encontrado', 404)
    if (entry.status !== 'pendente') {
      throw new AppError('INVALID_STATE', 'Apontamento já processado', 409)
    }
    return timeEntryRepository.update(id, {
      status: 'aprovado',
      ...(aprovadoPor ? { aprovadoPor } : {}),
      dataAprovacao: new Date(),
    })
  },

  async reject(id: string, _motivo?: string) {
    const entry = await timeEntryRepository.findById(id)
    if (!entry)
      throw new AppError('NOT_FOUND', 'Apontamento não encontrado', 404)
    if (entry.status !== 'pendente') {
      throw new AppError('INVALID_STATE', 'Apontamento já processado', 409)
    }
    return timeEntryRepository.update(id, { status: 'rejeitado' })
  },

  async listPendingApproval() {
    return timeEntryRepository.findPendingApproval()
  },
}