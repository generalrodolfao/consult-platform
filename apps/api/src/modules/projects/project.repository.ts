import { prisma } from '../../lib/prisma.js'

export const projectRepository = {
  async create(data: any) {
    return prisma.project.create({ data })
  },

  async findMany(params: {
    skip?: number
    take?: number
    where?: any
    orderBy?: any
    cursor?: any
  }) {
    return prisma.project.findMany({
      ...params,
      include: { client: true },
    })
  },

  async findById(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        client: true,
        _count: { select: { tasks: true, sprints: true } },
      },
    })
  },

  async update(id: string, data: any) {
    return prisma.project.update({ where: { id }, data })
  },
}