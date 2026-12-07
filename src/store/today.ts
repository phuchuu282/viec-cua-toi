import { create } from 'zustand'
import { toDateString } from '../lib/dates'
import type { DateString } from '../types'

const now = () => toDateString(new Date())

/** The current day. Follows midnight, also when the app stayed open in the background. */
export const useToday = create<DateString>()(now)

export function startToday(): () => void {
  const update = () => useToday.setState(now())
  const timer = setInterval(update, 60_000)
  document.addEventListener('visibilitychange', update)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', update)
  }
}
