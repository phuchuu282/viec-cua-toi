import { ChevronRight, Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { TASK_STATUS } from '../../lib/tasks'
import { useData } from '../../store/data'
import type { Task } from '../../types'
import { AreaIcon } from '../area/AreaIcon'
import { TaskMeta } from './TaskMeta'
import { useTaskPanel } from './useTaskPanel'

/** Says which project the task belongs to. */
function Place({ projectId }: { projectId: string | null }) {
  const project = useData((state) => state.projects.find((p) => p.id === projectId))
  const area = useData((state) => state.areas.find((a) => a.id === project?.areaId))
  return (
    <span className="flex max-w-full items-center gap-1">
      {area ? <AreaIcon area={area} size={13} /> : <Inbox size={13} aria-hidden className="shrink-0" />}
      <span className="truncate">{project?.name ?? 'Inbox'}</span>
    </span>
  )
}

interface TaskListProps {
  tasks: Task[]
  omit?: 'priority' | 'dueDate'
  showPlace?: boolean
  /** An extra button at the end of each row. */
  action?(task: Task): ReactNode
}

/** Tasks below each other: tick one off, or open it. */
export function TaskList({ tasks, omit, showPlace, action }: TaskListProps) {
  const updateTask = useData((state) => state.updateTask)
  const { openTask } = useTaskPanel()
  if (tasks.length === 0) return null

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {tasks.map((task) => {
        const finished = task.status === 'done'
        const underway = task.status === 'doing' || task.status === 'waiting'
        return (
          <li key={task.id} className="flex items-start px-1 hover:bg-hover/50">
            <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
              <input
                type="checkbox"
                checked={finished}
                onChange={() => void updateTask(task.id, { status: finished ? 'todo' : 'done' })}
                aria-label={`Xong: ${task.title}`}
                className="size-4.5 accent-focus"
              />
            </label>
            <button
              type="button"
              onClick={() => openTask(task.id)}
              className="min-h-11 min-w-0 flex-1 rounded-lg py-3 pr-2 text-left text-sm -outline-offset-2"
            >
              <span className={`block break-words ${finished ? 'text-muted line-through' : ''}`}>
                {task.title}
              </span>
              <TaskMeta task={task} omit={omit}>
                {(showPlace || underway) && (
                  <>
                    {showPlace && <Place projectId={task.projectId} />}
                    {underway && <span>{TASK_STATUS[task.status]}</span>}
                  </>
                )}
              </TaskMeta>
            </button>
            {action?.(task)}
          </li>
        )
      })}
    </ul>
  )
}

/** Finished tasks, folded away until asked for. */
export function FinishedTasks({ title, ...list }: TaskListProps & { title: string }) {
  if (list.tasks.length === 0) return null
  return (
    <details className="group">
      <summary className="mb-1 flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded-lg pr-2 text-sm text-muted hover:text-ink md:min-h-8 [&::-webkit-details-marker]:hidden">
        <ChevronRight
          size={14}
          aria-hidden
          className="transition-transform group-open:rotate-90 motion-reduce:transition-none"
        />
        {title} ({list.tasks.length})
      </summary>
      <TaskList {...list} />
    </details>
  )
}
