import type { FastifyInstance } from 'fastify'
import { sprintService } from './sprint.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function sprintRoutes(app: FastifyInstance) {
  app.post<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/sprints',
    async (req, reply) => {
      try {
        const sprint = await sprintService.create(req.params.projectId, req.body)
        return reply.code(201).send(sprint)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.get<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/sprints',
    async (req, reply) => {
      try {
        const sprints = await sprintService.listByProject(req.params.projectId)
        return reply.send(sprints)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.post<{ Params: { sprintId: string } }>(
    '/v1/sprints/:sprintId/start',
    async (req, reply) => {
      try {
        const sprint = await sprintService.start(req.params.sprintId)
        return reply.send(sprint)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.post<{ Params: { sprintId: string } }>(
    '/v1/sprints/:sprintId/complete',
    async (req, reply) => {
      try {
        const sprint = await sprintService.complete(req.params.sprintId)
        return reply.send(sprint)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}