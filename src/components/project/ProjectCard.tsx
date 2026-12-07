import { Link } from 'react-router'
import { PROJECT_STATUS } from '../../lib/projects'
import { progressOf } from '../../lib/tasks'
import { useData } from '../../store/data'
import type { AreaColor, Project } from '../../types'
import { DueDate } from '../ui/DueDate'
import { ProgressBar } from '../ui/ProgressBar'

export function ProjectCard({ project, color }: { project: Project; color: AreaColor }) {
  const tasks = useData((state) => state.tasks)
  const { done, total, percent } = progressOf(tasks.filter((task) => task.projectId === project.id))
  const active = project.status === 'active'
  return (
    <Link
      to={`/du-an/${project.id}`}
      className="flex h-full flex-col rounded-xl border border-line bg-surface p-4 text-sm hover:border-line-strong"
    >
      <span className={`break-words ${active ? 'font-medium' : 'text-muted'}`}>{project.name}</span>
      <span className="mt-1 mb-3 flex flex-wrap gap-x-3 text-xs text-muted">
        {!active && <span>{PROJECT_STATUS[project.status]}</span>}
        <span>{total === 0 ? 'Chưa có việc' : `${done}/${total} việc xong`}</span>
        <DueDate date={project.dueDate} finished={project.status === 'done'} />
      </span>
      <ProgressBar
        label={`Tiến độ ${project.name}`}
        percent={percent}
        color={color}
        className="mt-auto h-1.5"
      />
    </Link>
  )
}
