import { Plus } from 'lucide-react'
import { AreaIcon } from '../components/area/AreaIcon'
import { ProjectCard } from '../components/project/ProjectCard'
import { Button } from '../components/ui/Button'
import { projectsOf } from '../lib/projects'
import { useData } from '../store/data'
import { useUi } from '../store/ui'
import type { Area } from '../types'

function AreaProjects({ area }: { area: Area }) {
  const projects = projectsOf(area.id, useData((state) => state.projects))
  const openDialog = useUi((ui) => ui.openDialog)
  return (
    <section>
      <h2 className="mb-2.5 flex items-center gap-2 font-semibold">
        <AreaIcon area={area} size={20} />
        <span className="min-w-0 break-words">{area.name}</span>
      </h2>
      {projects.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} color={area.color} />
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
    <div className="mx-auto max-w-5xl">
      <title>Tất cả dự án · Việc của tôi</title>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight md:text-3xl">Tất cả dự án</h1>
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
