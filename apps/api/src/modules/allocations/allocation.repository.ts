import { prisma } from '../../lib/prisma.js'

export const allocationRepository = {
  async create(data: any) {
    return prisma.allocation.create({
      data,
      include: { person: true, project: true },
    })
  },

  async findMany(where: any = {}) {
    return prisma.allocation.findMany({
      where,
      orderBy: { dataInicio: 'desc' },
      include: { person: true, project: true },
    })
  },
}