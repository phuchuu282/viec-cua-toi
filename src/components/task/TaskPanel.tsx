import { Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { formatDate, toDateString } from '../../lib/dates'
import { projectsOf } from '../../lib/projects'
import { PRIORITY, TASK_STATUS } from '../../lib/tasks'
import type { TaskChanges } from '../../store/createDataStore'
import { dataStore, useData } from '../../store/data'
import type { Task } from '../../types'
import { Button, IconButton } from '../ui/Button'
import { Field, inputClass } from '../ui/Field'
import { Segmented } from '../ui/Segmented'
import { useAutosave } from '../ui/useAutosave'
import { useShowModal } from '../ui/useShowModal'
import { Checklist } from './Checklist'
import { Labels } from './Labels'
import { useTaskPanel } from './useTaskPanel'

const formatMoment = (timestamp: string) => formatDate(toDateString(new Date(timestamp)))

function ProjectSelect({ value, onChange }: { value: string | null; onChange(id: string | null): void }) {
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

function DeleteTask({ task, onDeleted }: { task: Task; onDeleted(): void }) {
  const deleteTask = useData((state) => state.deleteTask)
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <Button variant="ghost" onClick={() => setAsking(true)} className="-ml-3 text-danger">
        <Trash2 size={15} />
        Xóa việc
      </Button>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-auto text-sm">Xóa hẳn việc này?</span>
      <Button autoFocus onClick={() => setAsking(false)}>
        Giữ lại
      </Button>
      <Button
        variant="danger"
        onClick={async () => {
          if (await deleteTask(task.id)) onDeleted()
        }}
      >
        Xóa việc
      </Button>
    </div>
  )
}

function TaskDetails({ task, onClose }: { task: Task; onClose(): void }) {
  const ref = useShowModal()
  const error = useData((state) => state.error)
  const updateTask = useData((state) => state.updateTask)
  const change = (changes: TaskChanges) => void updateTask(task.id, changes)

  const title = useAutosave(task.title, (value) => {
    if (value.trim()) change({ title: value.trim() })
  })
  const description = useAutosave(task.description, (value) => change({ description: value }))

  return (
    <dialog
      ref={ref}
      aria-label={`Chi tiết việc: ${task.title}`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="side-panel ml-auto h-dvh max-h-none w-full max-w-none bg-surface text-ink backdrop:bg-backdrop md:w-[28rem]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line py-2 pt-[max(0.5rem,env(safe-area-inset-top))] pr-2 pl-5">
          <p className="text-sm text-muted">
            {task.completedAt
              ? `Xong ngày ${formatMoment(task.completedAt)}`
              : `Tạo ngày ${formatMoment(task.createdAt)}`}
          </p>
          <IconButton data-autofocus label="Đóng" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="-mx-2">
            <textarea
              {...title}
              rows={1}
              aria-label="Tên việc"
              enterKeyHint="done"
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
                event.preventDefault()
                event.currentTarget.blur()
              }}
              className="field-sizing-content w-full resize-none rounded-lg px-2 py-1 text-lg font-semibold hover:bg-hover"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <Segmented
            label="Trạng thái"
            options={TASK_STATUS}
            value={task.status}
            onChange={(status) => change({ status })}
          />
          <Segmented
            label="Ưu tiên"
            options={PRIORITY}
            value={task.priority}
            onChange={(priority) => change({ priority })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Hạn chót">
              <input
                type="date"
                value={task.dueDate ?? ''}
                onChange={(event) => change({ dueDate: event.target.value || null })}
                className={inputClass}
              />
            </Field>
            <Field label="Dự án">
              <ProjectSelect
                value={task.projectId}
                onChange={(projectId) => change({ projectId })}
              />
            </Field>
          </div>
          <Labels labels={task.labels} onChange={(labels) => change({ labels })} />
          <Checklist
            items={task.checklist}
            onChange={(update) => {
              const latest = dataStore.getState().tasks.find((other) => other.id === task.id)
              if (latest) change({ checklist: update(latest.checklist) })
            }}
          />
          <Field label="Mô tả">
            <textarea
              {...description}
              rows={5}
              className={`${inputClass} field-sizing-content min-h-28`}
            />
          </Field>
          <DeleteTask task={task} onDeleted={onClose} />
        </div>
      </div>
    </dialog>
  )
}

/** Shows the task named in the address, on whichever page that is. */
export function TaskPanel() {
  const { taskId, closeTask } = useTaskPanel()
  const task = useData((state) => state.tasks.find((other) => other.id === taskId))
  return task ? <TaskDetails key={task.id} task={task} onClose={closeTask} /> : null
}
