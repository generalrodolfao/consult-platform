import { z } from 'zod'

export const askCopilotSchema = z.object({
  pergunta: z.string().min(1).max(500),
})

export type AskCopilotInput = z.infer<typeof askCopilotSchema>