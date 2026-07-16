import { prisma } from '../../lib/prisma.js'

export const taskRepository = {
  async create(data: any) {
    return prisma.task.create({
      data,
      include: { project: true, sprint: true },
    })
  },

  async findManyByProject(projectId: string, where: any = {}) {
    return prisma.task.findMany({
      where: { projectId, ...where },
      orderBy: { ordem: 'asc' },
    })
  },

  async findById(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: { project: true, sprint: true, parent: true },
    })
  },

  async update(id: string, data: any) {
    return prisma.task.update({ where: { id }, data })
  },
}