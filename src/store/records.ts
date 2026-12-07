import type { AppData } from '../types'

export const alive = (record: { deletedAt: string | null }) => record.deletedAt === null

/**
 * The live records, with loose ends from other devices tied up: while this device
 * added something to an area or project, another one may have deleted it. Nothing may
 * become invisible, so such an area stays, and such tasks show up in the Inbox.
 */
export function visibleData(data: AppData): AppData {
  const projects = data.projects.filter(alive)
  const usedAreas = new Set(projects.map((project) => project.areaId))
  const projectIds = new Set(projects.map((project) => project.id))
  return {
    areas: data.areas
      .filter((area) => alive(area) || usedAreas.has(area.id))
      .map((area) => ({ ...area, deletedAt: null })),
    projects,
    tasks: data.tasks
      .filter(alive)
      .map((task) =>
        task.projectId && !projectIds.has(task.projectId) ? { ...task, projectId: null } : task,
      ),
  }
}

/**
 * The time for an edit of `record`. Always later than the edit it replaces, even when
 * that one came from a device whose clock runs ahead; otherwise the older one would win.
 */
export function editTime(record: { updatedAt: string }): string {
  return new Date(Math.max(Date.now(), Date.parse(record.updatedAt) + 1)).toISOString()
}

export function edited<T extends { updatedAt: string }>(record: T, changes: Partial<NoInfer<T>>): T {
  return { ...record, ...changes, updatedAt: editTime(record) }
}

export function deleted<T extends { updatedAt: string; deletedAt: string | null }>(record: T): T {
  const now = editTime(record)
  return { ...record, updatedAt: now, deletedAt: now }
}
