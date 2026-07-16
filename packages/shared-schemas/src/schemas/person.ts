import { z } from 'zod'

export const senioridadeSchema = z.enum(['junior', 'pleno', 'senior', 'lead', 'principal'])

export const skillSchema = z.object({
  nome: z.string(),
  categoria: z.enum([
    'frontend',
    'backend',
    'devops',
    'data',
    'design',
    'gestao',
    'qa',
  ]),
  nivel: z.enum(['basico', 'intermediario', 'avancado', 'expert']),
})

export const createPersonSchema = z.object({
  nome: z.string().min(3).max(200),
  email: z.string().email(),
  senioridade: senioridadeSchema,
  custoHora: z.number().min(0),
  skills: z.array(skillSchema).default([]),
  horasDisponiveisSemana: z.number().min(0).default(40),
})

export const feriasSchema = z.object({
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date(),
})

export type Senioridade = z.infer<typeof senioridadeSchema>
export type Skill = z.infer<typeof skillSchema>
export type CreatePersonInput = z.infer<typeof createPersonSchema>
export type Ferias = z.infer<typeof feriasSchema>