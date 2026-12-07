import { createStore } from 'zustand/vanilla'
import { newId } from '../lib/id'
import { columnOf, ordersAfterInsert } from '../lib/tasks'
import { type Storage, StorageError } from '../storage/Storage'
import type { AppData, Area, Project, Task, TaskStatus } from '../types'

export type AreaInput = Pick<Area, 'name' | 'color' | 'icon'>
export type ProjectInput = Pick<
  Project,
  'areaId' | 'name' | 'description' | 'status' | 'dueDate'
>

export type TaskChanges = Partial<
  Pick<
    Task,
    | 'projectId' | 'title' | 'description' | 'status' | 'priority' | 'dueDate' | 'labels'
    | 'checklist'
  >
>

export interface DataState extends AppData {
  status: 'loading' | 'ready' | 'failed'
  /** Why loading or the latest save failed, in words for the user. */
  error: string | null

  load(): Promise<void>
  dismissError(): void

  // Every action resolves to null/false when the change could not be saved.
  addArea(input: AreaInput): Promise<Area | null>
  updateArea(id: string, input: AreaInput): Promise<boolean>
  /** Refuses while the area still has projects. */
  deleteArea(id: string): Promise<boolean>

  addProject(input: ProjectInput): Promise<Project | null>
  updateProject(id: string, input: ProjectInput): Promise<boolean>
  deleteProject(id: string, tasks: 'move-to-inbox' | 'delete'): Promise<boolean>

  /** Goes to the bottom of its column. */
  addTask(input: TaskChanges & { title: string }): Promise<Task | null>
  updateTask(id: string, changes: TaskChanges): Promise<boolean>
  /** Put a task at a position in a column of its project; `index` does not count the task itself. */
  moveTask(id: string, status: TaskStatus, index: number): Promise<boolean>
  deleteTask(id: string): Promise<boolean>
}

const alive = (record: { deletedAt: string | null }) => record.deletedAt === null

/**
 * The live records, with loose ends from other devices tied up: while this device
 * added something to an area or project, another one may have deleted it. Nothing may
 * become invisible, so such an area stays, and such tasks show up in the Inbox.
 */
function visibleData(data: AppData): AppData {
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
function editTime(record: { updatedAt: string }): string {
  return new Date(Math.max(Date.now(), Date.parse(record.updatedAt) + 1)).toISOString()
}

function edited<T extends { updatedAt: string }>(record: T, changes: Partial<NoInfer<T>>): T {
  return { ...record, ...changes, updatedAt: editTime(record) }
}

function deleted<T extends { updatedAt: string; deletedAt: string | null }>(record: T): T {
  const now = editTime(record)
  return { ...record, updatedAt: now, deletedAt: now }
}

/** completedAt follows the status: set on reaching "done", cleared on leaving it. */
function withStatus(task: Task, status: TaskStatus): Pick<Task, 'status' | 'completedAt'> {
  if (status !== 'done') return { status, completedAt: null }
  return { status, completedAt: task.completedAt ?? new Date().toISOString() }
}

const nextOrder = (records: { order: number }[]) =>
  records.reduce((max, record) => Math.max(max, record.order), 0) + 1

function messageOf(error: unknown): string {
  return error instanceof StorageError ? error.message : 'Có lỗi không rõ khi lưu dữ liệu.'
}

/** The state only ever holds live records; deleted ones stay behind in storage. */
export function createDataStore(storage: Storage) {
  return createStore<DataState>()((set, get) => {
    async function refresh() {
      set(visibleData(await storage.load()))
    }

    /** Save first, then show: the screen never shows something that was not saved. */
    async function commit(changes: Partial<AppData>): Promise<boolean> {
      try {
        await storage.put(changes)
        await refresh()
        set({ error: null })
        return true
      } catch (error) {
        set({ error: `Chưa lưu được. ${messageOf(error)}` })
        return false
      }
    }

    const newRecord = (siblings: { order: number }[]) => {
      const now = new Date().toISOString()
      return {
        id: newId(),
        order: nextOrder(siblings),
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      }
    }

    return {
      areas: [],
      projects: [],
      tasks: [],
      status: 'loading',
      error: null,

      async load() {
        try {
          await refresh()
          set({ status: 'ready', error: null })
        } catch (error) {
          set({ status: 'failed', error: messageOf(error) })
        }
      },

      dismissError: () => set({ error: null }),

      async addArea(input) {
        const area: Area = { ...newRecord(get().areas), ...input }
        return (await commit({ areas: [area] })) ? area : null
      },

      async updateArea(id, input) {
        const area = get().areas.find((a) => a.id === id)
        if (!area) return false
        return commit({ areas: [edited(area, input)] })
      },

      async deleteArea(id) {
        const area = get().areas.find((a) => a.id === id)
        if (!area || get().projects.some((p) => p.areaId === id)) return false
        return commit({ areas: [deleted(area)] })
      },

      async addProject(input) {
        const siblings = get().projects.filter((p) => p.areaId === input.areaId)
        const project: Project = { ...newRecord(siblings), ...input }
        return (await commit({ projects: [project] })) ? project : null
      },

      async updateProject(id, input) {
        const project = get().projects.find((p) => p.id === id)
        if (!project) return false
        const moved = project.areaId !== input.areaId
        const order = moved
          ? nextOrder(get().projects.filter((p) => p.areaId === input.areaId))
          : project.order
        return commit({ projects: [edited(project, { ...input, order })] })
      },

      async deleteProject(id, tasksAction) {
        const project = get().projects.find((p) => p.id === id)
        if (!project) return false
        const tasks = get()
          .tasks.filter((task) => task.projectId === id)
          .map((task) =>
            tasksAction === 'delete' ? deleted(task) : edited(task, { projectId: null }),
          )
        return commit({ projects: [deleted(project)], tasks })
      },

      async addTask(input) {
        const { projectId = null, status = 'todo' } = input
        const task: Task = {
          ...newRecord(columnOf(get().tasks, projectId, status)),
          projectId,
          description: '',
          priority: 'medium',
          dueDate: null,
          labels: [],
          checklist: [],
          ...input,
          status,
          completedAt: status === 'done' ? new Date().toISOString() : null,
        }
        return (await commit({ tasks: [task] })) ? task : null
      },

      async updateTask(id, changes) {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return false
        const next = edited(task, changes)
        if (next.status !== task.status || next.projectId !== task.projectId) {
          // It lands in another column: finished tasks on top, others at the bottom.
          const column = columnOf(get().tasks, next.projectId, next.status)
          const index = next.status === 'done' ? 0 : column.length
          next.order = ordersAfterInsert(column, id, index).get(id)!
          Object.assign(next, withStatus(task, next.status))
        }
        return commit({ tasks: [next] })
      },

      async moveTask(id, status, index) {
        const task = get().tasks.find((t) => t.id === id)
        if (!task) return false
        const column = columnOf(get().tasks, task.projectId, status).filter((t) => t.id !== id)
        const orders = ordersAfterInsert(column, id, index)
        return commit({
          tasks: [task, ...column]
            .filter((t) => orders.has(t.id))
            .map((t) =>
              edited(t, { order: orders.get(t.id), ...(t.id === id && withStatus(task, status)) }),
            ),
        })
      },

      async deleteTask(id) {
        const task = get().tasks.find((t) => t.id === id)
        return task ? commit({ tasks: [deleted(task)] }) : false
      },
    }
  })
}
