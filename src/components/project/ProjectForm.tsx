import { type SubmitEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { PROJECT_STATUS } from '../../lib/projects'
import { useData } from '../../store/data'
import type { ProjectInput } from '../../store/createDataStore'
import { useUi } from '../../store/ui'
import type { Project, ProjectStatus } from '../../types'
import { Button } from '../ui/Button'
import { Field, FieldGroup, inputClass } from '../ui/Field'
import { Modal, ModalActions } from '../ui/Modal'

interface ProjectFormProps {
  project?: Project
  /** The area to start with when creating a project. */
  areaId?: string
  onClose(): void
}

export function ProjectForm({ project, areaId, onClose }: ProjectFormProps) {
  const areas = useData((state) => state.areas).toSorted((a, b) => a.order - b.order)
  const addProject = useData((state) => state.addProject)
  const updateProject = useData((state) => state.updateProject)
  const openDialog = useUi((ui) => ui.openDialog)
  const navigate = useNavigate()
  const [input, setInput] = useState<ProjectInput>(() => ({
    areaId: project?.areaId ?? areaId ?? areas[0]?.id ?? '',
    name: project?.name ?? '',
    description: project?.description ?? '',
    status: project?.status ?? 'active',
    dueDate: project?.dueDate ?? null,
  }))
  const name = input.name.trim()

  if (areas.length === 0) {
    return (
      <Modal title="Dự án mới" onClose={onClose}>
        <p className="text-sm">
          Mỗi dự án thuộc một lĩnh vực, ví dụ Công việc hoặc Gia đình. Hãy tạo lĩnh vực đầu tiên
          trước.
        </p>
        <ModalActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button data-autofocus variant="primary" onClick={() => openDialog({ type: 'area' })}>
            Tạo lĩnh vực
          </Button>
        </ModalActions>
      </Modal>
    )
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!name) return
    const values = { ...input, name, description: input.description.trim() }
    if (project) {
      if (await updateProject(project.id, values)) onClose()
      return
    }
    const created = await addProject(values)
    if (created) {
      onClose()
      navigate(`/du-an/${created.id}`)
    }
  }

  return (
    <Modal title={project ? 'Sửa dự án' : 'Dự án mới'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Tên">
          <input
            data-autofocus
            required
            value={input.name}
            onChange={(event) => setInput({ ...input, name: event.target.value })}
            className={inputClass}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Lĩnh vực">
            <select
              value={input.areaId}
              onChange={(event) => setInput({ ...input, areaId: event.target.value })}
              className={inputClass}
            >
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Hạn chót">
            <input
              type="date"
              value={input.dueDate ?? ''}
              onChange={(event) => setInput({ ...input, dueDate: event.target.value || null })}
              className={inputClass}
            />
          </Field>
        </div>

        <FieldGroup label="Trạng thái">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-hover p-1">
            {(Object.keys(PROJECT_STATUS) as ProjectStatus[]).map((status) => (
              <label
                key={status}
                className="grid min-h-10 place-items-center rounded-md text-sm text-muted has-checked:bg-surface has-checked:font-medium has-checked:text-ink md:min-h-8"
              >
                <input
                  type="radio"
                  name="status"
                  checked={input.status === status}
                  onChange={() => setInput({ ...input, status })}
                  className="sr-only"
                />
                {PROJECT_STATUS[status]}
              </label>
            ))}
          </div>
        </FieldGroup>

        <Field label="Mô tả">
          <textarea
            rows={3}
            value={input.description}
            onChange={(event) => setInput({ ...input, description: event.target.value })}
            className={inputClass}
          />
        </Field>

        <ModalActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary" disabled={!name}>
            {project ? 'Lưu' : 'Tạo dự án'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
