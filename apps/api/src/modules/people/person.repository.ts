import { prisma } from '../../lib/prisma.js'

export const personRepository = {
  async create(data: any) {
    return prisma.person.create({ data })
  },

  async findMany(where: any = {}) {
    return prisma.person.findMany({ where, orderBy: { nome: 'asc' } })
  },

  async findById(id: string) {
    return prisma.person.findUnique({ where: { id } })
  },
}