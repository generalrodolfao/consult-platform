import type { FastifyInstance } from 'fastify'
import { clientService } from './client.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function clientRoutes(app: FastifyInstance) {
  app.post('/v1/clients', async (req, reply) => {
    try {
      const client = await clientService.create(req.body)
      return reply.code(201).send(client)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/clients', async (_req, reply) => {
    try {
      const clients = await clientService.list()
      return reply.send(clients)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get<{ Params: { id: string } }>(
    '/v1/clients/:id/consolidated',
    async (req, reply) => {
      try {
        const result = await clientService.getConsolidated(req.params.id)
        return reply.send(result)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}