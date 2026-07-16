import { z } from 'zod'

export const sprintStatusSchema = z.enum(['planejada', 'ativa', 'concluida', 'cancelada'])

export const createSprintSchema = z.object({
  projetoId: z.string().uuid(),
  nome: z.string().min(1).max(100),
  objetivo: z.string().max(1000).optional(),
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date(),
})

export type CreateSprintInput = z.infer<typeof createSprintSchema>
export type SprintStatus = z.infer<typeof sprintStatusSchema>