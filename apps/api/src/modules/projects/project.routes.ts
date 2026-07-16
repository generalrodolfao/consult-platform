import type { FastifyInstance } from 'fastify'
import { projectService } from './project.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function projectRoutes(app: FastifyInstance) {
  app.post('/v1/projects', async (req, reply) => {
    try {
      const project = await projectService.create(req.body)
      return reply.code(201).send(project)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/projects', async (req, reply) => {
    try {
      const query = req.query as { status?: string; limit?: string }
      const opts: { status?: string; limit?: number } = {}
      if (query.status) opts.status = query.status
      if (query.limit) opts.limit = Number(query.limit)
      const projects = await projectService.list(opts)
      return reply.send(projects)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get<{ Params: { id: string } }>('/v1/projects/:id', async (req, reply) => {
    try {
      const project = await projectService.getById(req.params.id)
      return reply.send(project)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.patch<{ Params: { id: string } }>(
    '/v1/projects/:id',
    async (req, reply) => {
      try {
        const project = await projectService.update(req.params.id, req.body)
        return reply.send(project)
      } catch (err) {
        return sendError(reply, err)
      }
    },
  )
}