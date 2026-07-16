import type { FastifyInstance } from 'fastify'
import { timeEntryService } from './time-entry.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function timeEntryRoutes(app: FastifyInstance) {
  app.post('/v1/time-entries', async (req, reply) => {
    try {
      const entry = await timeEntryService.create(req.body)
      return reply.code(201).send(entry)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/time-entries', async (req, reply) => {
    try {
      const query = req.query as {
        projectId?: string
        pessoaId?: string
        status?: string
      }
      const filters: {
        projectId?: string
        pessoaId?: string
        status?: string
      } = {}
      if (query.projectId) filters.projectId = query.projectId
      if (query.pessoaId) filters.pessoaId = query.pessoaId
      if (query.status) filters.status = query.status
      const entries = await timeEntryService.list(filters)
      return reply.send(entries)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/time-entries/pending-approval', async (_req, reply) => {
    try {
      const entries = await timeEntryService.listPendingApproval()
      return reply.send(entries)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.post<{ Params: { id: string } }>(
    '/v1/time-entries/:id/approve',
    async (req, reply) => {
      try {
        const body = (req.body ?? {}) as { aprovadoPor?: string }
        const entry = await timeEntryService.approve(req.params.id, body.aprovadoPor)
        return reply.send(entry)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.post<{ Params: { id: string } }>(
    '/v1/time-entries/:id/reject',
    async (req, reply) => {
      try {
        const body = (req.body ?? {}) as { motivo?: string }
        const entry = await timeEntryService.reject(req.params.id, body.motivo)
        return reply.send(entry)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}