import { X } from 'lucide-react'
import { type KeyboardEvent, useId, useMemo, useState } from 'react'
import { useData } from '../../store/data'

interface LabelsProps {
  labels: string[]
  onChange(labels: string[]): void
}

const same = (a: string, b: string) => a.toLocaleLowerCase('vi') === b.toLocaleLowerCase('vi')

export function Labels({ labels, onChange }: LabelsProps) {
  const id = useId()
  const [text, setText] = useState('')
  const tasks = useData((state) => state.tasks)
  const known = useMemo(
    () =>
      [...new Set(tasks.flatMap((task) => task.labels))].sort((a, b) => a.localeCompare(b, 'vi')),
    [tasks],
  )

  function add() {
    const typed = text.trim()
    setText('')
    if (!typed || labels.some((label) => same(label, typed))) return
    // Reuse the existing spelling, or "Gấp" and "gấp" become two labels.
    onChange([...labels, known.find((label) => same(label, typed)) ?? typed])
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      add()
    }
    if (event.key === 'Backspace' && text === '' && labels.length > 0) {
      onChange(labels.slice(0, -1))
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        Nhãn
      </label>
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-line-strong p-1">
        {labels.map((label) => (
          <span key={label} className="flex max-w-full items-center rounded bg-hover pl-2 text-sm">
            <span className="truncate">{label}</span>
            <button
              type="button"
              aria-label={`Bỏ nhãn ${label}`}
              onClick={() => onChange(labels.filter((other) => other !== label))}
              className="grid size-9 shrink-0 place-items-center text-muted hover:text-ink md:size-7"
            >
              <X size={13} />
            </button>
          </span>
        ))}
        <input
          id={id}
          list={`${id}-known`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={add}
          enterKeyHint="done"
          placeholder={labels.length === 0 ? 'Gõ nhãn, rồi nhấn Enter' : ''}
          className="min-w-24 flex-1 rounded px-2 py-1 text-base outline-none placeholder:text-muted md:text-sm"
        />
        <datalist id={`${id}-known`}>
          {known
            .filter((label) => !labels.includes(label))
            .map((label) => (
              <option key={label} value={label} />
            ))}
        </datalist>
      </div>
    </div>
  )
}
