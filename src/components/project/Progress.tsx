import { areaColor } from '../../lib/areaLook'
import { progressOf } from '../../lib/tasks'
import { useData } from '../../store/data'
import type { AreaColor } from '../../types'

export function Progress({ projectId, color }: { projectId: string; color: AreaColor }) {
  const tasks = useData((state) => state.tasks)
  const { done, total, percent } = progressOf(tasks.filter((task) => task.projectId === projectId))
  if (total === 0) return null
  return (
    <div className="flex max-w-xl items-center gap-3 text-sm">
      <div
        role="progressbar"
        aria-label="Tiến độ dự án"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 flex-1 overflow-hidden rounded-full bg-hover"
      >
        <div
          className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${percent}%`, background: areaColor(color) }}
        />
      </div>
      <span className="font-medium tabular-nums">{percent}%</span>
      <span className="text-muted tabular-nums">
        {done}/{total} việc xong
      </span>
    </div>
  )
}
