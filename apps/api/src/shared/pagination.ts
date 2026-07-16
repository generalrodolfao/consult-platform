export interface CursorPage {
  cursor?: string
  limit: number
}

export interface PaginatedResult<T> {
  data: T[]
  nextCursor: string | null
}

const CURSOR_PREFIX = 'cursor_'

export function encodeCursor(id: string): string {
  return Buffer.from(CURSOR_PREFIX + id).toString('base64url')
}

export function decodeCursor(cursor: string): string | null {
  try {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf8')
    if (!decoded.startsWith(CURSOR_PREFIX)) return null
    return decoded.slice(CURSOR_PREFIX.length)
  } catch {
    return null
  }
}

export function paginate<T extends { id: string }>(
  rows: T[],
  limit: number,
): PaginatedResult<T> {
  const data = rows.slice(0, limit)
  const nextCursor =
    rows.length > limit && data.length > 0
      ? encodeCursor(data[data.length - 1]!.id)
      : null
  return { data, nextCursor }
}