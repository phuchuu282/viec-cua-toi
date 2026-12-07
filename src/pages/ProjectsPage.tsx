import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { AreaIcon } from '../components/area/AreaIcon'
import { Button } from '../components/ui/Button'
import { DueDate } from '../components/ui/DueDate'
import { PROJECT_STATUS, projectsOf } from '../lib/projects'
import { useData } from '../store/data'
import { useUi } from '../store/ui'
import type { Area } from '../types'

function AreaProjects({ area }: { area: Area }) {
  const projects = projectsOf(area.id, useData((state) => state.projects))
  const openDialog = useUi((ui) => ui.openDialog)
  return (
    <section>
      <h2 className="mb-2 flex items-center gap-2 font-semibold">
        <AreaIcon area={area} size={20} />
        <span className="min-w-0 break-words">{area.name}</span>
      </h2>
      {projects.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                to={`/du-an/${project.id}`}
                className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-0.5 px-4 py-2.5 text-sm -outline-offset-2 hover:bg-hover"
              >
                <span
                  className={`min-w-40 flex-1 break-words ${project.status === 'active' ? 'font-medium' : 'text-muted'}`}
                >
                  {project.name}
                </span>
                <span className="flex gap-4 text-muted">
                  <DueDate date={project.dueDate} finished={project.status === 'done'} />
                  {project.status !== 'active' && <span>{PROJECT_STATUS[project.status]}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Button
        variant="ghost"
        onClick={() => openDialog({ type: 'project', areaId: area.id })}
        className="mt-1 text-muted"
      >
        <Plus size={16} />
        Thêm dự án
      </Button>
    </section>
  )
}

export function ProjectsPage() {
  const areas = useData((state) => state.areas).toSorted((a, b) => a.order - b.order)
  const openDialog = useUi((ui) => ui.openDialog)

  return (
    <div className="mx-auto max-w-3xl">
      <title>Tất cả dự án · Việc của tôi</title>
      <h1 className="mb-6 text-2xl font-semibold">Tất cả dự án</h1>
      {areas.length === 0 ? (
        <div className="max-w-md">
          <p className="mb-4 text-muted">
            Bắt đầu bằng một lĩnh vực trong cuộc sống của bạn, ví dụ Công việc, Gia đình hoặc Sức
            khỏe. Sau đó thêm các dự án vào từng lĩnh vực.
          </p>
          <Button variant="primary" onClick={() => openDialog({ type: 'area' })}>
            Tạo lĩnh vực đầu tiên
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {areas.map((area) => (
            <AreaProjects key={area.id} area={area} />
          ))}
        </div>
      )}
    </div>
  )
}
