import { prisma } from '../../lib/prisma.js'

export const sprintRepository = {
  async create(data: any) {
    return prisma.sprint.create({ data, include: { project: true } })
  },

  async findManyByProject(projectId: string) {
    return prisma.sprint.findMany({
      where: { projectId },
      orderBy: { dataInicio: 'asc' },
      include: { _count: { select: { tasks: true } } },
    })
  },

  async findById(id: string) {
    return prisma.sprint.findUnique({ where: { id }, include: { project: true } })
  },

  async update(id: string, data: any) {
    return prisma.sprint.update({ where: { id }, data })
  },
}