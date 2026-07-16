import { z } from 'zod'

export const marginStatusSchema = z.enum(['verde', 'amarelo', 'vermelho'])

export type MarginStatus = z.infer<typeof marginStatusSchema>