import { describeDueDate, formatDate } from '../../lib/dates'
import type { Project } from '../../types'

/** Finished projects show the plain date: nothing is late any more. */
export function DueDate({ project }: { project: Project }) {
  if (!project.dueDate) return null
  if (project.status === 'done') return <span>Hạn {formatDate(project.dueDate)}</span>
  const { text, overdue } = describeDueDate(project.dueDate)
  return (
    <span title={formatDate(project.dueDate)} className={overdue ? 'text-danger' : ''}>
      {text}
    </span>
  )
}
