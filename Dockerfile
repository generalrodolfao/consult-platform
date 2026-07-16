# Railway — Consult Platform Monorepo
# Builds either api or web based on RAILWAY_SERVICE_NAME

FROM node:22-slim AS build
RUN npm install -g pnpm@11.1.2
WORKDIR /app

# Copy all workspace config
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY tooling ./tooling
COPY packages/shared-schemas ./packages/shared-schemas

# Copy both apps (needed for typecheck deps)
COPY apps/api ./apps/api
COPY apps/web ./apps/web

# Install all dependencies
RUN pnpm install --no-frozen-lockfile

# Build shared-schemas first
RUN pnpm --filter @consult/shared-schemas build

# Build the target app based on SERVICE arg
ARG SERVICE
RUN if [ "$SERVICE" = "web" ]; then \
      pnpm --filter @consult/web build; \
    else \
      pnpm --filter @consult/api db:generate && pnpm --filter @consult/api build; \
    fi

# --- API runtime ---
FROM node:22-slim AS api-runtime
RUN npm install -g pnpm@11.1.2
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY --from=build /app/packages/shared-schemas/dist ./packages/shared-schemas/dist
COPY --from=build /app/package.json /app/pnpm-workspace.yaml /app/turbo.json ./
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/packages/shared-schemas/package.json ./packages/shared-schemas/package.json
EXPOSE 3001
CMD ["node", "apps/api/dist/server.js"]

# --- Web runtime (nginx) ---
FROM nginx:alpine AS web-runtime
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]