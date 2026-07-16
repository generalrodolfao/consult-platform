import { z } from 'zod'

export const timeEntryTypeSchema = z.enum(['faturavel', 'nao_faturavel'])
export const timeEntryStatusSchema = z.enum(['pendente', 'aprovado', 'rejeitado'])

export const createTimeEntrySchema = z.object({
  pessoaId: z.string().uuid(),
  projetoId: z.string().uuid(),
  tarefaId: z.string().uuid().optional(),
  data: z.coerce.date(),
  horas: z.number().min(0.25).max(24).multipleOf(0.25),
  tipo: timeEntryTypeSchema,
  descricao: z.string().max(1000).optional(),
})

export const approveTimeEntrySchema = z.object({
  motivo: z.string().optional(),
})

export type CreateTimeEntryInput = z.infer<typeof createTimeEntrySchema>
export type ApproveTimeEntryInput = z.infer<typeof approveTimeEntrySchema>
export type TimeEntryType = z.infer<typeof timeEntryTypeSchema>
export type TimeEntryStatus = z.infer<typeof timeEntryStatusSchema>