import type { Priority, Task, TaskStatus } from '../types'

export const TASK_STATUS: Record<TaskStatus, string> = {
  todo: 'Cần làm',
  doing: 'Đang làm',
  waiting: 'Chờ',
  done: 'Xong',
}

export const TASK_STATUSES = Object.keys(TASK_STATUS) as TaskStatus[]

export const PRIORITY: Record<Priority, string> = {
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
}

/** The id settles equal orders, so that every device shows the same sequence. */
export const byOrder = (a: Task, b: Task) => a.order - b.order || (a.id < b.id ? -1 : 1)

/** One column of a board, top to bottom. projectId null is the Inbox. */
export function columnOf(tasks: Task[], projectId: string | null, status: TaskStatus): Task[] {
  return tasks
    .filter((task) => task.projectId === projectId && task.status === status)
    .sort(byOrder)
}

export function progressOf(tasks: Task[]): { done: number; total: number; percent: number } {
  const total = tasks.length
  const done = tasks.filter((task) => task.status === 'done').length
  // Rounded down: 100% must mean that everything is finished.
  return { done, total, percent: total === 0 ? 0 : Math.floor((done / total) * 100) }
}

/** Halving the gap between two neighbours works this far down before digits run out. */
const SMALLEST_GAP = 1e-6

/**
 * New order values that put `id` at `index` of `column`, which must not contain it yet.
 * Normally only the moved task changes, which keeps syncing simple.
 */
export function ordersAfterInsert(column: Task[], id: string, index: number): Map<string, number> {
  const above = column[index - 1]
  const below = column[index]
  if (!above && !below) return new Map([[id, 1]])
  if (!above) return new Map([[id, below.order - 1]])
  if (!below) return new Map([[id, above.order + 1]])
  if (below.order - above.order > SMALLEST_GAP) {
    return new Map([[id, (above.order + below.order) / 2]])
  }
  // No room left between the two: number the whole column anew.
  const ids = column.map((task) => task.id)
  ids.splice(index, 0, id)
  return new Map(ids.map((taskId, position) => [taskId, position + 1]))
}
