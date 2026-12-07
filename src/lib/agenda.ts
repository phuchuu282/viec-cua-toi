import type { DateString, Priority, Project, Task } from '../types'
import { toDateString } from './dates'

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

const byId = (a: Task, b: Task) => (a.id < b.id ? -1 : 1)
const newestFirst = (a: Task, b: Task) => b.createdAt.localeCompare(a.createdAt) || byId(a, b)
const lastFinishedFirst = (a: Task, b: Task) =>
  (b.completedAt ?? '').localeCompare(a.completedAt ?? '') || byId(a, b)

/** Earliest deadline first, no deadline last; then by priority. `order` only counts within a project. */
const mostUrgentFirst = (a: Task, b: Task) =>
  (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999') ||
  RANK[a.priority] - RANK[b.priority] ||
  a.createdAt.localeCompare(b.createdAt) ||
  byId(a, b)

export interface Agenda {
  overdue: Task[]
  dueToday: Task[]
  /** High priority, and in neither of the lists above. */
  important: Task[]
  finishedToday: Task[]
}

/** What to look at today. Tasks of paused and finished projects stay out of the way. */
export function agendaOf(tasks: Task[], projects: Project[], today: DateString): Agenda {
  const resting = new Set(projects.filter((p) => p.status !== 'active').map((p) => p.id))
  const open = tasks
    .filter((task) => task.status !== 'done' && !(task.projectId && resting.has(task.projectId)))
    .sort(mostUrgentFirst)
  return {
    overdue: open.filter((task) => task.dueDate && task.dueDate < today),
    dueToday: open.filter((task) => task.dueDate === today),
    important: open.filter(
      (task) => task.priority === 'high' && (!task.dueDate || task.dueDate > today),
    ),
    finishedToday: tasks
      .filter((task) => task.completedAt && toDateString(new Date(task.completedAt)) === today)
      .sort(lastFinishedFirst),
  }
}

/** The task to begin with: what is due comes before the rest, and there the important ones. */
export function firstOf({ overdue, dueToday, important }: Agenda): Task | undefined {
  const due = [...overdue, ...dueToday]
  return due.find((task) => task.priority === 'high') ?? due[0] ?? important[0]
}

/** For example "Bạn có 1 việc quá hạn và 2 việc đến hạn hôm nay." */
export function summaryOf({ overdue, dueToday, important, finishedToday }: Agenda): string {
  const parts = [
    overdue.length > 0 && `${overdue.length} việc quá hạn`,
    dueToday.length > 0 && `${dueToday.length} việc đến hạn hôm nay`,
    important.length > 0 && `${important.length} việc ưu tiên cao`,
  ].filter((part) => part !== false)
  const list = new Intl.ListFormat('vi', { type: 'conjunction' }).format(parts)
  const waiting = list ? `Bạn có ${list}.` : 'Không có việc nào cần xử lý ngay.'
  return finishedToday.length > 0
    ? `${waiting} Hôm nay đã xong ${finishedToday.length} việc.`
    : waiting
}

/** Tasks without a project: the newest on top, right below the field for adding one. */
export function inboxOf(tasks: Task[]): { open: Task[]; finished: Task[] } {
  const inbox = tasks.filter((task) => task.projectId === null)
  return {
    open: inbox.filter((task) => task.status !== 'done').sort(newestFirst),
    finished: inbox.filter((task) => task.status === 'done').sort(lastFinishedFirst),
  }
}
