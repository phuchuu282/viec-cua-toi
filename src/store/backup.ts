import { AREA_COLORS } from '../lib/areaLook'
import { PROJECT_STATUS } from '../lib/projects'
import { PRIORITY, TASK_STATUS } from '../lib/tasks'
import { parseData, serializeData } from '../storage/format'
import { canonical } from '../storage/merge'
import { StorageError } from '../storage/Storage'
import type { AppData, DateString } from '../types'
import { alive, deleted, editTime, visibleData } from './records'

/**
 * add: bring back what is missing here and leave everything else as it is.
 * replace: make everything the way it is in the backup.
 */
export type RestoreMode = 'add' | 'replace'

export interface BackupDifference {
  added: number
  changed: number
  removed: number
}

const KINDS = ['areas', 'projects', 'tasks'] as const

export function createBackup({ areas, projects, tasks }: AppData, today: DateString) {
  return {
    name: `viec-cua-toi-${today}.json`,
    text: serializeData({ areas, projects, tasks }, 1),
  }
}

// --- Reading a file that could contain anything ---

type Check = (value: unknown) => boolean

const text: Check = (value) => typeof value === 'string'
const filled: Check = (value) => typeof value === 'string' && value.trim() !== ''
const orNull = (check: Check): Check => (value) => value === null || check(value)
const listOf = (check: Check): Check => (value) => Array.isArray(value) && value.every(check)
const keyOf = (options: object): Check => (value) => text(value) && Object.hasOwn(options, value as string)
const shape = (fields: Record<string, Check>): Check => (value) =>
  typeof value === 'object' &&
  value !== null &&
  Object.entries(fields).every(([name, check]) => check((value as Record<string, unknown>)[name]))

/** Edits are compared as text, so the format has to be exactly the one the app writes. */
const moment: Check = (value) => {
  const time = text(value) ? new Date(value as string) : null
  return time !== null && !Number.isNaN(time.getTime()) && time.toISOString() === value
}
const day: Check = (value) => text(value) && moment(`${value as string}T00:00:00.000Z`)

const record = {
  id: filled,
  order: Number.isFinite,
  createdAt: moment,
  updatedAt: moment,
  deletedAt: orNull(moment),
}

const VALID: Record<(typeof KINDS)[number], Check> = {
  areas: shape({ ...record, name: filled, color: keyOf(AREA_COLORS), icon: text }),
  projects: shape({
    ...record,
    areaId: filled,
    name: filled,
    description: text,
    status: keyOf(PROJECT_STATUS),
    dueDate: orNull(day),
  }),
  tasks: shape({
    ...record,
    projectId: orNull(filled),
    title: filled,
    description: text,
    status: keyOf(TASK_STATUS),
    priority: keyOf(PRIORITY),
    dueDate: orNull(day),
    labels: listOf(filled),
    checklist: listOf(shape({ id: filled, text, done: (value) => typeof value === 'boolean' })),
    completedAt: orNull(moment),
  }),
}

/** Accepts backups, and also a data.json downloaded from the history on GitHub. */
export function readBackup(raw: string): AppData {
  const data = parseData(raw, 'trong file')
  for (const kind of KINDS) {
    const records: unknown = data[kind]
    if (!listOf(VALID[kind])(records) || new Set(data[kind].map(({ id }) => id)).size < data[kind].length) {
      throw new StorageError('File này có mục không đúng định dạng của app nên không nhập được.')
    }
  }
  const visible = visibleData(data)
  const areaIds = new Set(visible.areas.map((area) => area.id))
  if (visible.projects.some((project) => !areaIds.has(project.areaId))) {
    throw new StorageError('File này thiếu lĩnh vực của một số dự án nên không nhập được.')
  }
  return visible
}

// --- Restoring ---

/** `current` is everything in storage, deleted records included. */
export function changesFor(current: AppData, backup: AppData, mode: RestoreMode): AppData {
  function changes<T extends AppData[(typeof KINDS)[number]][number]>(here: T[], there: T[]): T[] {
    const own = new Map(here.map((item) => [item.id, item]))
    const restored = there.flatMap((item) => {
      const mine = own.get(item.id)
      if (mine && alive(mine)) {
        if (mode === 'add') return []
        if (canonical({ ...mine, updatedAt: '' }) === canonical({ ...item, updatedAt: '' })) return []
      }
      // Later than both versions, so that it also wins on the other devices.
      const latest = mine && mine.updatedAt > item.updatedAt ? mine : item
      return [{ ...item, updatedAt: editTime(latest) }]
    })
    if (mode === 'add') return restored
    const kept = new Set(there.map((item) => item.id))
    return [...restored, ...here.filter((item) => alive(item) && !kept.has(item.id)).map(deleted)]
  }
  return {
    areas: changes(current.areas, backup.areas),
    projects: changes(current.projects, backup.projects),
    tasks: changes(current.tasks, backup.tasks),
  }
}

export function differenceOf(changes: AppData, current: AppData): BackupDifference {
  const difference = { added: 0, changed: 0, removed: 0 }
  for (const kind of KINDS) {
    const here = new Set(current[kind].filter(alive).map(({ id }) => id))
    for (const item of changes[kind]) {
      if (!alive(item)) difference.removed++
      else if (here.has(item.id)) difference.changed++
      else difference.added++
    }
  }
  return difference
}
