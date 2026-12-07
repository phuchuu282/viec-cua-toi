import { areaColor } from '../../lib/areaLook'
import type { AreaColor } from '../../types'

interface ProgressBarProps {
  label: string
  percent: number
  color: AreaColor
  className?: string
}

export function ProgressBar({ label, percent, color, className = '' }: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`overflow-hidden rounded-full bg-hover ${className}`}
    >
      <div
        className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${percent}%`, background: areaColor(color) }}
      />
    </div>
  )
}
