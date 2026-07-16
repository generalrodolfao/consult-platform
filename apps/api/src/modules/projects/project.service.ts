import { createProjectSchema, updateProjectSchema } from '@consult/shared-schemas'
import { projectRepository } from './project.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const projectService = {
  async create(input: unknown) {
    const data = createProjectSchema.parse(input)
    return projectRepository.create({ ...data, tenantId: DEFAULT_TENANT })
  },

  async list(opts: { status?: string; limit?: number; cursor?: string } = {}) {
    const limit = Math.min(opts.limit ?? 20, 100)
    return projectRepository.findMany({
      take: limit,
      where: opts.status ? { status: opts.status } : {},
      orderBy: { createdAt: 'desc' },
    })
  },

  async getById(id: string) {
    const project = await projectRepository.findById(id)
    if (!project) throw new AppError('NOT_FOUND', 'Projeto não encontrado', 404)
    return project
  },

  async update(id: string, input: unknown) {
    const data = updateProjectSchema.parse(input)
    const project = await projectRepository.update(id, data)
    return project
  },
}