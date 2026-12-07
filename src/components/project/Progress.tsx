import { progressOf } from '../../lib/tasks'
import { useData } from '../../store/data'
import type { AreaColor } from '../../types'
import { ProgressBar } from '../ui/ProgressBar'

export function Progress({ projectId, color }: { projectId: string; color: AreaColor }) {
  const tasks = useData((state) => state.tasks)
  const { done, total, percent } = progressOf(tasks.filter((task) => task.projectId === projectId))
  if (total === 0) return null
  return (
    <div className="flex max-w-xl items-center gap-3 text-sm">
      <ProgressBar label="Tiến độ dự án" percent={percent} color={color} className="h-2 flex-1" />
      <span className="font-medium tabular-nums">{percent}%</span>
      <span className="text-muted tabular-nums">
        {done}/{total} việc xong
      </span>
    </div>
  )
}
