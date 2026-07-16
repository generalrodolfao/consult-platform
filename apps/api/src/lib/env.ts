export const env = {
  PORT: Number(process.env['PORT'] ?? 3001),
  DATABASE_URL:
    process.env['DATABASE_URL'] ??
    'postgresql://postgres:postgres@localhost:5432/consult?schema=public',
  NODE_ENV: process.env['NODE_ENV'] ?? 'development',
}