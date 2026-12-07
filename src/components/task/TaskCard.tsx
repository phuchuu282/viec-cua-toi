import type { ComponentProps } from 'react'
import type { Task } from '../../types'
import { TaskMeta } from './TaskMeta'

export function TaskCard({ task, className = '', ...props }: ComponentProps<'div'> & { task: Task }) {
  return (
    <div
      className={`rounded-lg border border-line bg-surface px-3 py-2.5 text-sm ${className}`}
      {...props}
    >
      <p className={`break-words ${task.status === 'done' ? 'text-muted line-through' : ''}`}>
        {task.title}
      </p>
      <TaskMeta task={task} />
    </div>
  )
}
