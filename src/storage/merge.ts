import type { AppData } from '../types'

interface Versioned {
  id: string
  updatedAt: string
}

/** The same text for the same content, whatever order the fields are in. */
export function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, inner) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => (a < b ? -1 : 1)))
      : inner,
  )
}

/** > 0 when `a` should win, < 0 when `b` should, 0 when they are the same. */
function compare(a: Versioned, b: Versioned): number {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? 1 : -1
  const [textA, textB] = [canonical(a), canonical(b)]
  // Same moment, different content: any rule will do, as long as every device
  // picks the same winner.
  return textA === textB ? 0 : textA > textB ? 1 : -1
}

export interface MergeResult {
  data: AppData
  /** `mine` lacked something that the result has. */
  mineBehind: boolean
  /** `theirs` lacked something that the result has. */
  theirsBehind: boolean
}

/**
 * Combine two copies of the data, record by record; the latest edit of each record
 * wins. Deletions are edits too (see deletedAt), so nothing comes back by accident.
 */
export function mergeData(mine: AppData, theirs: AppData): MergeResult {
  let mineBehind = false
  let theirsBehind = false

  function merge<T extends Versioned>(a: T[], b: T[]): T[] {
    const result = new Map(a.map((record) => [record.id, record]))
    const idsInB = new Set(b.map((record) => record.id))
    if (a.some((record) => !idsInB.has(record.id))) theirsBehind = true
    for (const record of b) {
      const own = result.get(record.id)
      const order = own ? compare(own, record) : -1
      if (order < 0) {
        result.set(record.id, record)
        mineBehind = true
      } else if (order > 0) {
        theirsBehind = true
      }
    }
    return [...result.values()]
  }

  const data = {
    areas: merge(mine.areas, theirs.areas),
    projects: merge(mine.projects, theirs.projects),
    tasks: merge(mine.tasks, theirs.tasks),
  }
  return { data, mineBehind, theirsBehind }
}
