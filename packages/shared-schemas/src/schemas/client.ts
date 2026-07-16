import { z } from 'zod'

export const createClientSchema = z.object({
  nome: z.string().min(3).max(200),
  contato: z.string().optional(),
  segmento: z.string().optional(),
  email: z.string().email().optional(),
  telefone: z.string().optional(),
})

export const contractTypeSchema = z.enum(['time_materials', 'fixed_price', 'retainer'])
export const contractStatusSchema = z.enum(['rascunho', 'ativo', 'encerrado', 'cancelado'])

export const createContractSchema = z.object({
  clienteId: z.string().uuid(),
  tipo: contractTypeSchema,
  valorTotal: z.number().min(0).optional(),
  taxaHoraria: z.number().min(0).optional(),
  horasContratadas: z.number().min(0).optional(),
  dataInicio: z.coerce.date(),
  dataFim: z.coerce.date().optional(),
})

export type CreateClientInput = z.infer<typeof createClientSchema>
export type ContractType = z.infer<typeof contractTypeSchema>
export type ContractStatus = z.infer<typeof contractStatusSchema>
export type CreateContractInput = z.infer<typeof createContractSchema>