import type { FastifyInstance } from 'fastify'
import { taskService } from './task.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function taskRoutes(app: FastifyInstance) {
  app.post<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/tasks',
    async (req, reply) => {
      try {
        const task = await taskService.create(req.params.projectId, req.body)
        return reply.code(201).send(task)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.get<{ Params: { projectId: string } }>(
    '/v1/projects/:projectId/tasks',
    async (req, reply) => {
      try {
        const query = req.query as { status?: string }
        const tasks = await taskService.listByProject(
          req.params.projectId,
          query.status,
        )
        return reply.send(tasks)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )

  app.patch<{ Params: { id: string } }>(
    '/v1/tasks/:id',
    async (req, reply) => {
      try {
        const task = await taskService.update(req.params.id, req.body)
        return reply.send(task)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}