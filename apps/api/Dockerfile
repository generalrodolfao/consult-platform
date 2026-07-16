FROM node:22-slim
WORKDIR /app
RUN npm install -g pnpm
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @consult/api db:generate
RUN pnpm --filter @consult/api build
EXPOSE 3001
CMD ["node", "apps/api/dist/server.js"]