import { prisma } from '../../lib/prisma.js'

export const clientRepository = {
  async create(data: any) {
    return prisma.client.create({ data })
  },

  async findMany(where: any = {}) {
    return prisma.client.findMany({
      where,
      orderBy: { nome: 'asc' },
      include: { _count: { select: { projects: true, contracts: true } } },
    })
  },

  async findById(id: string) {
    return prisma.client.findUnique({
      where: { id },
      include: {
        projects: { select: { id: true, nome: true, status: true } },
        contracts: true,
      },
    })
  },
}