import { createSprintSchema } from '@consult/shared-schemas'
import { sprintRepository } from './sprint.repository.js'
import { projectRepository } from '../projects/project.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const sprintService = {
  async create(projectId: string, input: unknown) {
    const project = await projectRepository.findById(projectId)
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)

    const data = createSprintSchema.parse({ ...(input as object), projectId })
    const { projetoId: _ignored, ...rest } = data
    return sprintRepository.create({ ...rest, tenantId: DEFAULT_TENANT })
  },

  async listByProject(projectId: string) {
    return sprintRepository.findManyByProject(projectId)
  },

  async start(sprintId: string) {
    const sprint = await sprintRepository.findById(sprintId)
    if (!sprint) throw new AppError('NOT_FOUND', 'Sprint não encontrada', 404)
    if (sprint.status !== 'planejada') {
      throw new AppError(
        'INVALID_STATE',
        'Apenas sprints planejadas podem ser iniciadas',
        409,
      )
    }
    return sprintRepository.update(sprintId, { status: 'ativa' })
  },

  async complete(sprintId: string) {
    const sprint = await sprintRepository.findById(sprintId)
    if (!sprint) throw new AppError('NOT_FOUND', 'Sprint não encontrada', 404)
    if (sprint.status !== 'ativa') {
      throw new AppError(
        'INVALID_STATE',
        'Apenas sprints ativas podem ser concluídas',
        409,
      )
    }
    return sprintRepository.update(sprintId, { status: 'concluida' })
  },
}