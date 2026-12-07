import { ChevronDown, ChevronsUp, ListChecks } from 'lucide-react'
import type { ComponentProps } from 'react'
import type { Task } from '../../types'
import { DueDate } from '../ui/DueDate'

export function TaskCard({ task, className = '', ...props }: ComponentProps<'div'> & { task: Task }) {
  const finished = task.status === 'done'
  const checked = task.checklist.filter((item) => item.done).length
  const hasDetails =
    task.priority !== 'medium' || task.dueDate || task.checklist.length > 0 || task.labels.length > 0

  return (
    <div
      className={`rounded-lg border border-line bg-surface px-3 py-2.5 text-sm ${className}`}
      {...props}
    >
      <p className={`break-words ${finished ? 'text-muted line-through' : ''}`}>{task.title}</p>
      {hasDetails && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
          {task.priority === 'high' && (
            <span className="flex items-center gap-0.5 text-ink">
              <ChevronsUp size={14} aria-hidden style={{ color: 'var(--area-orange)' }} />
              Ưu tiên cao
            </span>
          )}
          {task.priority === 'low' && (
            <span className="flex items-center gap-0.5">
              <ChevronDown size={14} aria-hidden />
              Ưu tiên thấp
            </span>
          )}
          <DueDate date={task.dueDate} finished={finished} />
          {task.checklist.length > 0 && (
            <span className="flex items-center gap-1">
              <ListChecks size={14} aria-label="Việc con" />
              {checked}/{task.checklist.length}
            </span>
          )}
          {task.labels.map((label) => (
            <span key={label} className="max-w-full truncate rounded bg-hover px-1.5 py-0.5">
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
