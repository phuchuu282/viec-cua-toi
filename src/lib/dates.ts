import type { DateString } from '../types'

export function toDateString(date: Date): DateString {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Whole days from one calendar day to another, unaffected by timezones. */
export function daysBetween(from: DateString, to: DateString): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

export function formatDate(date: DateString): string {
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}

const WEEKDAY = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'UTC' })

/** For example "Thứ Hai". */
export const weekdayOf = (date: DateString) => WEEKDAY.format(Date.parse(date))

export function greetingAt(hour: number): string {
  if (hour >= 4 && hour < 11) return 'Chào buổi sáng'
  if (hour >= 11 && hour < 13) return 'Chào buổi trưa'
  if (hour >= 13 && hour < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

export function describeDueDate(
  due: DateString,
  today: DateString,
): { text: string; overdue: boolean } {
  const days = daysBetween(today, due)
  if (days < 0) return { text: `Quá hạn ${-days} ngày`, overdue: true }
  if (days === 0) return { text: 'Hạn hôm nay', overdue: false }
  if (days === 1) return { text: 'Hạn ngày mai', overdue: false }
  if (days <= 14) return { text: `Còn ${days} ngày`, overdue: false }
  return { text: `Hạn ${formatDate(due)}`, overdue: false }
}
