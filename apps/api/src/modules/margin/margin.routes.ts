import type { FastifyInstance } from 'fastify'
import { marginService } from './margin.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function marginRoutes(app: FastifyInstance) {
  app.get<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/margin',
    async (req, reply) => {
      try {
        const margin = await marginService.calculateProjectMargin(
          req.params.projectId,
        )
        return reply.send(margin)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.get<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/margin/history',
    async (req, reply) => {
      try {
        const query = req.query as { limit?: string }
        const history = await marginService.getMarginHistory(
          req.params.projectId,
          query.limit ? Number(query.limit) : undefined,
        )
        return reply.send(history)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}