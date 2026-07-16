import { createAllocationSchema } from '@consult/shared-schemas'
import { allocationRepository } from './allocation.repository.js'
import { projectRepository } from '../projects/project.repository.js'
import { personRepository } from '../people/person.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const allocationService = {
  async create(input: unknown) {
    const data = createAllocationSchema.parse(input)

    const [project, person] = await Promise.all([
      projectRepository.findById(data.projetoId),
      personRepository.findById(data.pessoaId),
    ])
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)
    if (!person) throw new AppError('NOT_FOUND', 'Pessoa não encontrada', 404)

    const { projetoId, ...rest } = data
    return allocationRepository.create({
      ...rest,
      projectId: projetoId,
      tenantId: DEFAULT_TENANT,
    })
  },

  async list(filters: { pessoaId?: string; projectId?: string } = {}) {
    return allocationRepository.findMany(filters)
  },
}