# Railway — Consult Platform API
# Build context: repository root

FROM node:22-slim AS base
RUN npm install -g pnpm@11.1.2
WORKDIR /app

# Copy workspace config
COPY package.json pnpm-workspace.yaml turbo.json ./
COPY tooling ./tooling

# Copy shared schemas (dependency of api)
COPY packages/shared-schemas ./packages/shared-schemas

# Copy api
COPY apps/api ./apps/api

# Install dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma client
RUN pnpm --filter @consult/api db:generate

# Build
RUN pnpm --filter @consult/api build

# Expose port
EXPOSE 3001

# Start
CMD ["node", "apps/api/dist/server.js"]