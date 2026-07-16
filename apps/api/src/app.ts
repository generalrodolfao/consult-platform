import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { env } from './lib/env.js'
import { projectRoutes } from './modules/projects/project.routes.js'
import { taskRoutes } from './modules/tasks/task.routes.js'
import { sprintRoutes } from './modules/sprints/sprint.routes.js'
import { timeEntryRoutes } from './modules/time-entries/time-entry.routes.js'
import { personRoutes } from './modules/people/person.routes.js'
import { allocationRoutes } from './modules/allocations/allocation.routes.js'
import { clientRoutes } from './modules/clients/client.routes.js'
import { marginRoutes } from './modules/margin/margin.routes.js'
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js'
import { AppError } from './shared/errors.js'
import { sendError } from './shared/error-handler.js'

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV === 'development',
  })

  await app.register(cors, {
    origin: env.NODE_ENV === 'development' ? ['http://localhost:5173'] : true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  })

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Consult Platform API',
        description:
          'Backend da plataforma de gestão de consultoria de TI — projetos, timesheet, margem e alocação.',
        version: '0.1.0',
      },
    },
  })

  await app.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
  })

  await app.register(projectRoutes)
  await app.register(taskRoutes)
  await app.register(sprintRoutes)
  await app.register(timeEntryRoutes)
  await app.register(personRoutes)
  await app.register(allocationRoutes)
  await app.register(clientRoutes)
  await app.register(marginRoutes)
  await app.register(dashboardRoutes)

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof AppError) {
      return sendError(reply, err)
    }
    app.log.error(err)
    return reply.code(500).send({
      error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor' },
    })
  })

  return app
}