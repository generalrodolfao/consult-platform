import { createTaskSchema, updateTaskSchema } from '@consult/shared-schemas'
import { taskRepository } from './task.repository.js'
import { projectRepository } from '../projects/project.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const taskService = {
  async create(projectId: string, input: unknown) {
    const project = await projectRepository.findById(projectId)
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)

    const data = createTaskSchema.parse({ ...(input as object), projectId })
    const { projetoId: _ignored, ...rest } = data
    return taskRepository.create({ ...rest, tenantId: DEFAULT_TENANT })
  },

  async listByProject(projectId: string, status?: string) {
    return taskRepository.findManyByProject(
      projectId,
      status ? { status } : {},
    )
  },

  async update(taskId: string, input: unknown) {
    const existing = await taskRepository.findById(taskId)
    if (!existing) throw new AppError('NOT_FOUND', 'Tarefa não encontrada', 404)

    const data = updateTaskSchema.parse(input)
    const { projetoId: _ignored, ...rest } = data
    return taskRepository.update(taskId, rest as Record<string, unknown>)
  },
}