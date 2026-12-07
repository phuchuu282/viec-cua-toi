import { describe, expect, it } from 'vitest'
import { describeDueDate, toDateString, weekdayOf } from './dates'

describe('dates', () => {
  it('uses the local day, also late at night', () => {
    expect(toDateString(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07')
    expect(toDateString(new Date(2026, 0, 1, 0, 1))).toBe('2026-01-01')
  })

  it('names the weekday', () => {
    expect(weekdayOf('2026-12-07')).toBe('Thứ Hai')
    expect(weekdayOf('2026-12-13')).toBe('Chủ Nhật')
  })

  it.each([
    ['2026-12-05', 'Quá hạn 2 ngày', true],
    ['2026-12-07', 'Hạn hôm nay', false],
    ['2026-12-08', 'Hạn ngày mai', false],
    ['2026-12-21', 'Còn 14 ngày', false],
    ['2027-01-15', 'Hạn 15/01/2027', false],
  ])('%s → %s', (due, text, overdue) => {
    expect(describeDueDate(due, '2026-12-07')).toEqual({ text, overdue })
  })
})
