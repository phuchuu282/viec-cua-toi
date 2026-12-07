import { Plus, X } from 'lucide-react'
import { type KeyboardEvent, useState } from 'react'
import { newId } from '../../lib/id'
import type { ChecklistItem } from '../../types'
import { IconButton } from '../ui/Button'
import { useAutosave } from '../ui/useAutosave'

interface ItemProps {
  item: ChecklistItem
  onChange(changes: Partial<ChecklistItem>): void
  onRemove(): void
}

function Item({ item, onChange, onRemove }: ItemProps) {
  const text = useAutosave(item.text, (value) => {
    if (value.trim()) onChange({ text: value.trim() })
  })
  return (
    <li className="flex items-center gap-1">
      <label className="grid size-11 shrink-0 cursor-pointer place-items-center md:size-8">
        <input
          type="checkbox"
          checked={item.done}
          onChange={(event) => onChange({ done: event.target.checked })}
          aria-label={item.text}
          className="size-4.5 accent-focus md:size-4"
        />
      </label>
      <input
        {...text}
        aria-label="Nội dung việc con"
        className={`min-w-0 flex-1 rounded px-1 py-1.5 text-base hover:bg-hover md:text-sm ${item.done ? 'text-muted line-through' : ''}`}
      />
      <IconButton label={`Xóa việc con ${item.text}`} onClick={onRemove}>
        <X size={15} />
      </IconButton>
    </li>
  )
}

interface ChecklistProps {
  items: ChecklistItem[]
  /** Receives a function, so that each change starts from the latest saved list. */
  onChange(change: (items: ChecklistItem[]) => ChecklistItem[]): void
}

export function Checklist({ items, onChange }: ChecklistProps) {
  const [text, setText] = useState('')
  const done = items.filter((item) => item.done).length

  function add() {
    const trimmed = text.trim()
    if (!trimmed) return
    onChange((latest) => [...latest, { id: newId(), text: trimmed, done: false }])
    setText('')
  }

  return (
    <section aria-label="Việc con">
      <h3 className="mb-1 text-sm font-medium">
        Việc con{' '}
        {items.length > 0 && (
          <span className="font-normal text-muted">
            {done}/{items.length}
          </span>
        )}
      </h3>
      <ul>
        {items.map((item) => (
          <Item
            key={item.id}
            item={item}
            onChange={(changes) =>
              onChange((latest) =>
                latest.map((other) => (other.id === item.id ? { ...other, ...changes } : other)),
              )
            }
            onRemove={() =>
              onChange((latest) => latest.filter((other) => other.id !== item.id))
            }
          />
        ))}
      </ul>
      <div className="flex items-center gap-1">
        <span className="grid size-11 shrink-0 place-items-center text-muted md:size-8">
          <Plus size={16} aria-hidden />
        </span>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) add()
          }}
          onBlur={add}
          enterKeyHint="done"
          aria-label="Thêm việc con"
          placeholder="Thêm việc con, rồi nhấn Enter"
          className="min-w-0 flex-1 rounded px-1 py-1.5 text-base placeholder:text-muted hover:bg-hover md:text-sm"
        />
      </div>
    </section>
  )
}
