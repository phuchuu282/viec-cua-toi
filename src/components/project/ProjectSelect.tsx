import { projectsOf } from '../../lib/projects'
import { useData } from '../../store/data'
import { inputClass } from '../ui/Field'

interface ProjectSelectProps {
  /** null = Inbox */
  value: string | null
  onChange(id: string | null): void
}

export function ProjectSelect({ value, onChange }: ProjectSelectProps) {
  const areas = useData((state) => state.areas).toSorted((a, b) => a.order - b.order)
  const projects = useData((state) => state.projects)
  return (
    <select
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value || null)}
      className={inputClass}
    >
      <option value="">Inbox</option>
      {areas.map((area) => (
        <optgroup key={area.id} label={area.name}>
          {projectsOf(area.id, projects).map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}
