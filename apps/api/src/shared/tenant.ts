import { randomUUID } from 'node:crypto'

// Fixed UUID for the default tenant (single-tenant MVP)
// In production, this will come from the JWT token
export const DEFAULT_TENANT = process.env['DEFAULT_TENANT_ID'] ?? '00000000-0000-0000-0000-000000000001'

export function generateUUID(): string {
  return randomUUID()
}