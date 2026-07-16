import type { FastifyInstance } from 'fastify'
import { personService } from './person.service.js'
import { sendError } from '../../shared/error-handler.js'

export async function personRoutes(app: FastifyInstance) {
  app.post('/v1/people', async (req, reply) => {
    try {
      const person = await personService.create(req.body)
      return reply.code(201).send(person)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get('/v1/people', async (req, reply) => {
    try {
      const query = req.query as { ativo?: string }
      const people = await personService.list(query.ativo)
      return reply.send(people)
    } catch (err) {
      return sendError(reply, err)
    }
  })

  app.get<{ Params: { id: string } }>('/v1/people/:id', async (req, reply) => {
    try {
      const person = await personService.getById(req.params.id)
      return reply.send(person)
    } catch (err) {
      return sendError(reply, err)
    }
  })
}