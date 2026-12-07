import { ArrowRight } from 'lucide-react'
import { type Agenda, firstOf, summaryOf } from '../../lib/agenda'
import { useTaskPanel } from '../task/useTaskPanel'
import { Landscape } from './Landscape'

/** The day in one or two sentences, and where to begin. */
export function Overview({ agenda }: { agenda: Agenda }) {
  const { openTask } = useTaskPanel()
  const first = firstOf(agenda)
  return (
    <section
      aria-label="Tổng quan"
      className="relative isolate flex min-h-36 flex-col justify-center gap-2 overflow-hidden rounded-2xl border border-line bg-tint p-5 md:p-6"
    >
      <Landscape className="absolute inset-y-0 right-0 -z-10 h-full w-1/2 mask-l-from-20% md:w-3/5" />
      <p className="max-w-[68%] text-sm leading-relaxed md:max-w-[56%]">{summaryOf(agenda)}</p>
      {first && (
        <button
          type="button"
          onClick={() => openTask(first.id)}
          className="min-h-11 w-fit max-w-[68%] rounded-lg text-left text-sm font-medium text-accent-ink hover:underline md:min-h-8 md:max-w-[56%]"
        >
          <span className="line-clamp-3">
            Bắt đầu với “{first.title}” <ArrowRight size={15} aria-hidden className="inline" />
          </span>
        </button>
      )}
    </section>
  )
}
