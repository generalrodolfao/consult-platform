import type { FastifyInstance } from 'fastify'
import { allocationService } from './allocation.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function allocationRoutes(app: FastifyInstance) {
  app.post('/v1/allocations', async (req, reply) => {
    try {
      const allocation = await allocationService.create(req.body)
      return reply.code(201).send(allocation)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/allocations', async (req, reply) => {
    try {
      const query = req.query as { pessoaId?: string; projectId?: string }
      const filters: { pessoaId?: string; projectId?: string } = {}
      if (query.pessoaId) filters.pessoaId = query.pessoaId
      if (query.projectId) filters.projectId = query.projectId
      const allocations = await allocationService.list(filters)
      return reply.send(allocations)
    } catch (err) {
      return sendError(reply, err)
    }
  })
}