import { Plus } from 'lucide-react'
import { type KeyboardEvent, useRef, useState } from 'react'
import { useData } from '../../store/data'
import type { TaskStatus } from '../../types'
import { inputClass } from '../ui/Field'

interface AddTaskProps {
  projectId: string | null
  status: TaskStatus
  /** Says where the task goes, for screen readers. */
  columnName: string
}

/** Type, Enter, type the next one. */
export function AddTask({ projectId, status, columnName }: AddTaskProps) {
  const addTask = useData((state) => state.addTask)
  const [title, setTitle] = useState<string | null>(null)
  const cancelled = useRef(false)

  async function save(): Promise<boolean> {
    const trimmed = title?.trim()
    return !trimmed || (await addTask({ projectId, status, title: trimmed })) !== null
  }

  async function onKeyDown(event: KeyboardEvent) {
    // While an input method is composing a letter, Enter belongs to it.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      // Removing the field also blurs it, and that would save.
      cancelled.current = true
      setTitle(null)
    }
    if (event.key === 'Enter' && (await save())) setTitle('')
  }

  if (title === null) {
    return (
      <button
        type="button"
        onClick={() => {
          cancelled.current = false
          setTitle('')
        }}
        aria-label={`Thêm việc vào cột ${columnName}`}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-muted hover:bg-hover hover:text-ink md:min-h-9"
      >
        <Plus size={16} aria-hidden />
        Thêm việc
      </button>
    )
  }

  return (
    <input
      autoFocus
      value={title}
      onChange={(event) => setTitle(event.target.value)}
      onKeyDown={onKeyDown}
      onBlur={async () => {
        if (!cancelled.current && (await save())) setTitle(null)
      }}
      enterKeyHint="done"
      aria-label={`Tên việc mới trong cột ${columnName}`}
      placeholder="Tên việc, rồi nhấn Enter"
      className={inputClass}
    />
  )
}
