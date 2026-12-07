import { Pencil, Trash2 } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { AreaIcon } from '../components/area/AreaIcon'
import { Progress } from '../components/project/Progress'
import { Board } from '../components/task/Board'
import { Button } from '../components/ui/Button'
import { DueDate } from '../components/ui/DueDate'
import { PROJECT_STATUS } from '../lib/projects'
import { useData } from '../store/data'
import { useUi } from '../store/ui'

export function ProjectPage() {
  const { projectId } = useParams()
  const project = useData((state) => state.projects.find((p) => p.id === projectId))
  const area = useData((state) => state.areas.find((a) => a.id === project?.areaId))
  const openDialog = useUi((ui) => ui.openDialog)

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-2xl font-semibold">Không tìm thấy dự án</h1>
        <p className="mb-4 text-muted">Dự án này không có trên thiết bị, hoặc đã bị xóa.</p>
        <Link to="/du-an" className="font-medium underline underline-offset-4">
          Xem tất cả dự án
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl">
      <title>{`${project.name} · Việc của tôi`}</title>
      {area && (
        <p className="mb-1 flex items-center gap-2 text-sm text-muted">
          <AreaIcon area={area} size={16} />
          <span className="min-w-0 break-words">{area.name}</span>
        </p>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <h1 className="min-w-0 text-2xl font-semibold tracking-tight break-words md:text-3xl">{project.name}</h1>
        <div className="flex gap-2">
          <Button onClick={() => openDialog({ type: 'project', projectId: project.id })}>
            <Pencil size={15} />
            Sửa
          </Button>
          <Button onClick={() => openDialog({ type: 'delete-project', projectId: project.id })}>
            <Trash2 size={15} />
            Xóa
          </Button>
        </div>
      </div>
      <p className="mt-2 flex gap-4 text-sm text-muted">
        <span>{PROJECT_STATUS[project.status]}</span>
        <DueDate date={project.dueDate} finished={project.status === 'done'} />
      </p>
      {project.description && (
        <p className="mt-4 max-w-prose text-sm leading-relaxed break-words whitespace-pre-wrap">
          {project.description}
        </p>
      )}
      <div className="mt-5 space-y-5">
        <Progress projectId={project.id} color={area?.color ?? 'gray'} />
        <Board key={project.id} projectId={project.id} />
      </div>
    </div>
  )
}
