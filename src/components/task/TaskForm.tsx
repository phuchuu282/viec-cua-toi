import { type SubmitEvent, useState } from 'react'
import { useLocation } from 'react-router'
import { PRIORITY } from '../../lib/tasks'
import { useData } from '../../store/data'
import { useToday } from '../../store/today'
import type { Task } from '../../types'
import { ProjectSelect } from '../project/ProjectSelect'
import { Button } from '../ui/Button'
import { Field, inputClass } from '../ui/Field'
import { Modal, ModalActions } from '../ui/Modal'
import { Segmented } from '../ui/Segmented'

type NewTask = Pick<Task, 'title' | 'projectId' | 'dueDate' | 'priority'>

/** Adds a task from anywhere. It starts out so that it shows up on the page behind the form. */
export function TaskForm({ onClose }: { onClose(): void }) {
  const { pathname } = useLocation()
  const today = useToday()
  const projects = useData((state) => state.projects)
  const addTask = useData((state) => state.addTask)
  const [input, setInput] = useState<NewTask>(() => ({
    title: '',
    projectId: projects.find((project) => pathname === `/du-an/${project.id}`)?.id ?? null,
    dueDate: pathname === '/' ? today : null,
    priority: 'medium',
  }))
  const title = input.title.trim()

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (title && (await addTask({ ...input, title }))) onClose()
  }

  return (
    <Modal title="Việc mới" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Tên việc">
          <input
            data-autofocus
            required
            value={input.title}
            onChange={(event) => setInput({ ...input, title: event.target.value })}
            className={inputClass}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Dự án">
            <ProjectSelect
              value={input.projectId}
              onChange={(projectId) => setInput({ ...input, projectId })}
            />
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
        <Segmented
          label="Ưu tiên"
          options={PRIORITY}
          value={input.priority}
          onChange={(priority) => setInput({ ...input, priority })}
        />
        <ModalActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary" disabled={!title}>
            Thêm việc
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
