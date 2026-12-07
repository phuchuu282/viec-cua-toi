import { FolderInput } from 'lucide-react'
import { AddTask } from '../components/task/AddTask'
import { FinishedTasks, TaskList } from '../components/task/TaskList'
import { IconButton } from '../components/ui/Button'
import { Menu } from '../components/ui/Menu'
import { inboxOf } from '../lib/agenda'
import { AREA_ICONS, areaColor } from '../lib/areaLook'
import { projectsOf } from '../lib/projects'
import { useData } from '../store/data'
import type { Task } from '../types'

function MoveToProject({ task }: { task: Task }) {
  const areas = useData((state) => state.areas).toSorted((a, b) => a.order - b.order)
  const projects = useData((state) => state.projects)
  const updateTask = useData((state) => state.updateTask)
  const items = areas.flatMap((area) =>
    projectsOf(area.id, projects)
      .filter((project) => project.status !== 'done')
      .map((project) => ({
        id: project.id,
        label: project.name,
        icon: (AREA_ICONS[area.icon] ?? AREA_ICONS.star).Icon,
        iconColor: areaColor(area.color),
        onSelect: () => void updateTask(task.id, { projectId: project.id }),
      })),
  )
  if (items.length === 0) return null
  return (
    <Menu
      items={items}
      trigger={(props) => (
        <IconButton label={`Chuyển vào dự án: ${task.title}`} className="md:mt-1.5" {...props}>
          <FolderInput size={17} />
        </IconButton>
      )}
    />
  )
}

export function InboxPage() {
  const { open, finished } = inboxOf(useData((state) => state.tasks))
  return (
    <div className="mx-auto max-w-3xl">
      <title>Inbox · Việc của tôi</title>
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Inbox</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        Ghi nhanh việc chưa thuộc dự án nào, rồi chuyển vào dự án sau.
      </p>
      <div className="space-y-4">
        <AddTask alwaysOpen defaults={{ projectId: null }} place="Inbox" />
        <TaskList tasks={open} action={(task) => <MoveToProject task={task} />} />
        <FinishedTasks title="Đã xong" tasks={finished} />
      </div>
    </div>
  )
}
