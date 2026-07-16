import { z } from 'zod'

export const taskTypeSchema = z.enum(['epic', 'story', 'task', 'bug', 'subtask'])
export const taskStatusSchema = z.enum([
  'backlog',
  'a_fazer',
  'em_andamento',
  'em_revisao',
  'concluido',
  'cancelado',
])
export const prioritySchema = z.enum(['baixa', 'media', 'alta', 'critica'])

export const createTaskSchema = z.object({
  projetoId: z.string().uuid(),
  sprintId: z.string().uuid().optional(),
  tipo: taskTypeSchema,
  parentId: z.string().uuid().optional(),
  titulo: z.string().min(1).max(500),
  descricao: z.string().max(10000).optional(),
  responsavelId: z.string().uuid().optional(),
  prioridade: prioritySchema.default('media'),
  storyPoints: z.number().optional(),
  horasEstimadas: z.number().optional(),
  labels: z.array(z.string()).default([]),
  dataVencimento: z.coerce.date().optional(),
})

export const updateTaskSchema = createTaskSchema.partial().extend({
  status: taskStatusSchema.optional(),
  ordem: z.number().int().optional(),
})

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
export type TaskType = z.infer<typeof taskTypeSchema>
export type TaskStatus = z.infer<typeof taskStatusSchema>
export type Priority = z.infer<typeof prioritySchema>