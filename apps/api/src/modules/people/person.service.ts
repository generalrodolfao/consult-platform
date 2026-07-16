import { createPersonSchema } from '@consult/shared-schemas'
import { personRepository } from './person.repository.js'
import { AppError } from '../../shared/errors.js'

import { DEFAULT_TENANT } from '../../shared/tenant.js'

export const personService = {
  async create(input: unknown) {
    const data = createPersonSchema.parse(input)
    return personRepository.create({
      ...data,
      ferias: [],
      tenantId: DEFAULT_TENANT,
    })
  },

  async list(ativo?: string) {
    const where: Record<string, unknown> = {}
    if (ativo === 'true') where['ativo'] = true
    if (ativo === 'false') where['ativo'] = false
    return personRepository.findMany(where)
  },

  async getById(id: string) {
    const person = await personRepository.findById(id)
    if (!person) throw new AppError('NOT_FOUND', 'Pessoa não encontrada', 404)
    return person
  },
}