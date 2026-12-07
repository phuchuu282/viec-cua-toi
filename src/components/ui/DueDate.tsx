import { describeDueDate, formatDate } from '../../lib/dates'
import { useToday } from '../../store/today'
import type { DateString } from '../../types'

/** Finished things show the plain date: nothing is late any more. */
export function DueDate({ date, finished }: { date: DateString | null; finished: boolean }) {
  const today = useToday()
  if (!date) return null
  if (finished) return <span>Hạn {formatDate(date)}</span>
  const { text, overdue } = describeDueDate(date, today)
  return (
    <span title={formatDate(date)} className={overdue ? 'text-danger' : ''}>
      {text}
    </span>
  )
}
