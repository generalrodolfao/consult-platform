import type { FastifyReply } from 'fastify'
import { ZodError } from 'zod'
import { AppError } from './errors.js'

export function sendError(reply: FastifyReply, err: unknown): FastifyReply {
  if (err instanceof AppError) {
    return reply.code(err.statusCode).send({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    })
  }

  if (err instanceof ZodError) {
    return reply.code(400).send({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Dados inválidos',
        issues: err.issues,
      },
    })
  }

  return reply.code(500).send({
    error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor' },
  })
}