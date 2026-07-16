# Railway — Consult Platform Web (Frontend)
# Build static files with Vite, serve with Nginx

FROM node:22-slim AS build
RUN npm install -g pnpm@11.1.2
WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json ./
COPY tooling ./tooling
COPY packages/shared-schemas ./packages/shared-schemas
COPY apps/web ./apps/web

RUN pnpm install --no-frozen-lockfile
RUN pnpm --filter @consult/shared-schemas build
RUN pnpm --filter @consult/web build

FROM nginx:alpine
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]