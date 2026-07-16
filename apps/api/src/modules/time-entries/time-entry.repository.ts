import { prisma } from '../../lib/prisma.js'

export const timeEntryRepository = {
  async create(data: any) {
    return prisma.timeEntry.create({
      data,
      include: { person: true, project: true, task: true },
    })
  },

  async findMany(where: any = {}) {
    return prisma.timeEntry.findMany({
      where,
      orderBy: { data: 'desc' },
      include: { person: true, project: true },
    })
  },

  async findById(id: string) {
    return prisma.timeEntry.findUnique({ where: { id } })
  },

  async update(id: string, data: any) {
    return prisma.timeEntry.update({ where: { id }, data })
  },

  async findPendingApproval(tenantId?: string) {
    return prisma.timeEntry.findMany({
      where: { status: 'pendente', ...(tenantId ? { tenantId } : {}) },
      orderBy: { data: 'asc' },
      include: { person: true, project: true },
    })
  },
}