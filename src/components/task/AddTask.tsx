import { Plus } from 'lucide-react'
import { type KeyboardEvent, useRef, useState } from 'react'
import type { TaskChanges } from '../../store/createDataStore'
import { useData } from '../../store/data'
import { inputClass } from '../ui/Field'

interface AddTaskProps {
  /** What every task added here starts with. */
  defaults: TaskChanges
  /** Says where the task goes, for screen readers. */
  place: string
  /** Show the field right away instead of a button. */
  alwaysOpen?: boolean
}

/** Type, Enter, type the next one. */
export function AddTask({ defaults, place, alwaysOpen = false }: AddTaskProps) {
  const addTask = useData((state) => state.addTask)
  const atRest = alwaysOpen ? '' : null
  const [title, setTitle] = useState<string | null>(atRest)
  const cancelled = useRef(false)

  async function save(): Promise<boolean> {
    const trimmed = title?.trim()
    return !trimmed || (await addTask({ ...defaults, title: trimmed })) !== null
  }

  async function onKeyDown(event: KeyboardEvent) {
    // While an input method is composing a letter, Enter belongs to it.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      // Removing the field also blurs it, and that would save.
      cancelled.current = true
      setTitle(atRest)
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
        aria-label={`Thêm việc vào ${place}`}
        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sm text-muted hover:bg-hover hover:text-ink md:min-h-9"
      >
        <Plus size={16} aria-hidden />
        Thêm việc
      </button>
    )
  }

  return (
    <input
      autoFocus={!alwaysOpen}
      value={title}
      onChange={(event) => {
        cancelled.current = false
        setTitle(event.target.value)
      }}
      onKeyDown={onKeyDown}
      onBlur={async () => {
        if (!cancelled.current && (await save())) setTitle(atRest)
      }}
      enterKeyHint="done"
      aria-label={`Tên việc mới, thêm vào ${place}`}
      placeholder="Tên việc, rồi nhấn Enter"
      className={inputClass}
    />
  )
}
