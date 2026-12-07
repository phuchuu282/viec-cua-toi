import { ChevronDown, ChevronsUp, ListChecks } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Task } from '../../types'
import { DueDate } from '../ui/DueDate'

interface TaskMetaProps {
  task: Task
  /** What the heading above the task already says. */
  omit?: 'priority' | 'dueDate'
  /** Goes first. */
  children?: ReactNode
}

/** The small line under a task's title. */
export function TaskMeta({ task, omit, children }: TaskMetaProps) {
  const priority = omit === 'priority' ? 'medium' : task.priority
  const dueDate = omit === 'dueDate' ? null : task.dueDate
  const checked = task.checklist.filter((item) => item.done).length
  const { checklist, labels } = task
  if (!children && priority === 'medium' && !dueDate && !checklist.length && !labels.length) return null

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
      {children}
      {priority === 'high' && (
        <span className="flex items-center gap-0.5 text-ink">
          <ChevronsUp size={14} aria-hidden style={{ color: 'var(--area-orange)' }} />
          Ưu tiên cao
        </span>
      )}
      {priority === 'low' && (
        <span className="flex items-center gap-0.5">
          <ChevronDown size={14} aria-hidden />
          Ưu tiên thấp
        </span>
      )}
      <DueDate date={dueDate} finished={task.status === 'done'} />
      {checklist.length > 0 && (
        <span className="flex items-center gap-1">
          <ListChecks size={14} aria-label="Việc con" />
          {checked}/{checklist.length}
        </span>
      )}
      {labels.map((label) => (
        <span key={label} className="max-w-full truncate rounded bg-hover px-1.5 py-0.5">
          {label}
        </span>
      ))}
    </div>
  )
}
