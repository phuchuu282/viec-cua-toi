/** A calendar day with no time or timezone: "YYYY-MM-DD". */
export type DateString = string
/** A moment in time: ISO 8601, UTC. */
export type Timestamp = string

interface BaseRecord {
  id: string
  order: number
  createdAt: Timestamp
  updatedAt: Timestamp
  /**
   * Set when the record is deleted. The record stays in storage so that another
   * device learns about the deletion instead of sending the record back.
   */
  deletedAt: Timestamp | null
}

export type AreaColor =
  | 'red' | 'orange' | 'amber' | 'green' | 'teal' | 'blue' | 'violet' | 'pink' | 'gray'

export interface Area extends BaseRecord {
  name: string
  color: AreaColor
  /** A key of AREA_ICONS in lib/areaLook.ts. */
  icon: string
}

export type ProjectStatus = 'active' | 'paused' | 'done'

export interface Project extends BaseRecord {
  areaId: string
  name: string
  description: string
  status: ProjectStatus
  dueDate: DateString | null
}

export type TaskStatus = 'todo' | 'doing' | 'waiting' | 'done'
export type Priority = 'high' | 'medium' | 'low'

export interface ChecklistItem {
  id: string
  text: string
  done: boolean
}

export interface Task extends BaseRecord {
  /** null = Inbox */
  projectId: string | null
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  dueDate: DateString | null
  labels: string[]
  checklist: ChecklistItem[]
  completedAt: Timestamp | null
}

export interface AppData {
  areas: Area[]
  projects: Project[]
  tasks: Task[]
}
