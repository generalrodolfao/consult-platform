# Railway — Consult Platform API
# Build context: repository root

FROM node:22-slim AS base
RUN npm install -g pnpm@11.1.2
WORKDIR /app

# Copy workspace config + lockfile
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./

# Copy tooling and packages
COPY tooling ./tooling
COPY packages/shared-schemas ./packages/shared-schemas

# Copy api
COPY apps/api ./apps/api

# Install dependencies
RUN pnpm install --no-frozen-lockfile

# Build shared-schemas first (API depends on it)
RUN pnpm --filter @consult/shared-schemas build

# Generate Prisma client
RUN pnpm --filter @consult/api db:generate

# Build API
RUN pnpm --filter @consult/api build

# Expose port
EXPOSE 3001

# Start
CMD ["node", "apps/api/dist/server.js"]