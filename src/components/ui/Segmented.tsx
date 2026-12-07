import { useId } from 'react'

interface SegmentedProps<T extends string> {
  label: string
  options: Record<T, string>
  value: T
  onChange(value: T): void
}

/** A few choices side by side, exactly one of them picked. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  const name = useId()
  const entries = Object.entries(options) as [T, string][]
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex gap-1 rounded-lg bg-hover p-1">
        {entries.map(([option, text]) => (
          <label
            key={option}
            className="grid min-h-10 flex-auto place-items-center rounded-md px-1 text-center text-sm text-muted has-checked:bg-surface has-checked:font-medium has-checked:text-ink md:min-h-8"
          >
            <input
              type="radio"
              name={name}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
