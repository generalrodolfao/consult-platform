import { z } from 'zod'

export const allocationTypeSchema = z.enum(['hard', 'soft'])

export const createAllocationSchema = z.object({
  pessoaId: z.string().uuid(),
  projetoId: z.string().uuid(),
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date(),
  percentualAlocacao: z.number().min(0.1).max(1).multipleOf(0.05),
  tipo: allocationTypeSchema.default('hard'),
})

export type AllocationType = z.infer<typeof allocationTypeSchema>
export type CreateAllocationInput = z.infer<typeof createAllocationSchema>