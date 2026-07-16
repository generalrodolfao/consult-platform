import { z } from 'zod'

export const projectTypeSchema = z.enum(['time_materials', 'fixed_price', 'retainer'])
export const projectStatusSchema = z.enum(['planejado', 'ativo', 'pausado', 'concluido', 'cancelado'])

export const createProjectSchema = z.object({
  nome: z.string().min(3).max(200),
  clienteId: z.string().uuid().optional(),
  tipo: projectTypeSchema,
  budgetHoras: z.number().min(0).optional(),
  budgetCusto: z.number().min(0).optional(),
  receitaPrevista: z.number().min(0).optional(),
  margemTarget: z.number().min(0).max(100).default(35),
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date().optional(),
})

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: projectStatusSchema.optional(),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
export type ProjectType = z.infer<typeof projectTypeSchema>
export type ProjectStatus = z.infer<typeof projectStatusSchema>