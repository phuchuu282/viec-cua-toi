import { describe, expect, it } from 'vitest'
import type { Project, Task } from '../types'
import { agendaOf, firstOf, inboxOf, summaryOf } from './agenda'

const today = '2026-12-07'
const task = (id: string, more: Partial<Task> = {}) =>
  ({
    id, projectId: null, title: id, status: 'todo', priority: 'medium', dueDate: null,
    createdAt: '2026-12-01T00:00:00.000Z', completedAt: null, ...more,
  }) as Task
const project = (id: string, status: Project['status']) => ({ id, status }) as Project

function agenda(tasks: Task[], projects: Project[] = []) {
  const lists = Object.entries(agendaOf(tasks, projects, today))
  return Object.fromEntries(lists.map(([name, list]) => [name, list.map((t: Task) => t.id)]))
}

describe('today', () => {
  it('puts every task in one list only', () => {
    expect(
      agenda([
        task('late', { dueDate: '2026-12-06', priority: 'high' }),
        task('now', { dueDate: today, priority: 'high' }),
        task('high', { priority: 'high' }),
        task('high later', { priority: 'high', dueDate: '2026-12-08' }),
        task('tomorrow', { dueDate: '2026-12-08' }),
        task('someday'),
      ]),
    ).toEqual({
      overdue: ['late'],
      dueToday: ['now'],
      important: ['high later', 'high'],
      finishedToday: [],
    })
  })

  it('sorts by deadline, then by priority', () => {
    const { overdue, dueToday } = agenda([
      task('low', { dueDate: today, priority: 'low' }),
      task('medium', { dueDate: today }),
      task('high', { dueDate: today, priority: 'high' }),
      task('1 day late', { dueDate: '2026-12-06', priority: 'high' }),
      task('1 year late', { dueDate: '2025-12-31', priority: 'low' }),
    ])
    expect(dueToday).toEqual(['high', 'medium', 'low'])
    expect(overdue).toEqual(['1 year late', '1 day late'])
  })

  it('hides open tasks of paused and finished projects', () => {
    const due = { dueDate: today }
    const { dueToday } = agenda(
      [
        task('active', { ...due, projectId: 'a' }),
        task('paused', { ...due, projectId: 'p' }),
        task('finished', { ...due, projectId: 'd' }),
        task('waiting', { ...due, status: 'waiting' }),
      ],
      [project('a', 'active'), project('p', 'paused'), project('d', 'done')],
    )
    expect(dueToday).toEqual(['active', 'waiting'])
  })

  it('lists what was finished today by the local clock, the latest first', () => {
    const done = (...time: [number, number, number, number]) =>
      ({ status: 'done', dueDate: today, completedAt: new Date(2026, ...time).toISOString() }) as const
    expect(
      agenda([
        task('yesterday', done(11, 6, 23, 59)),
        task('early', done(11, 7, 0, 1)),
        task('late', done(11, 7, 23, 59)),
      ]),
    ).toEqual({ overdue: [], dueToday: [], important: [], finishedToday: ['late', 'early'] })
  })
})

it('shows the newest Inbox task first and keeps finished ones apart', () => {
  const { open, finished } = inboxOf([
    task('old'),
    task('new', { createdAt: '2026-12-02T00:00:00.000Z', status: 'doing' }),
    task('done', { status: 'done', completedAt: '2026-12-03T00:00:00.000Z' }),
    task('elsewhere', { projectId: 'p' }),
  ])
  expect(open.map((t) => t.id)).toEqual(['new', 'old'])
  expect(finished.map((t) => t.id)).toEqual(['done'])
})

describe('overview', () => {
  const overview = (...tasks: Task[]) => {
    const result = agendaOf(tasks, [], today)
    return [summaryOf(result), firstOf(result)?.id]
  }

  it('counts what is waiting and names where to begin', () => {
    expect(overview()).toEqual(['Không có việc nào cần xử lý ngay.', undefined])
    expect(overview(task('a', { priority: 'high' }))).toEqual(['Bạn có 1 việc ưu tiên cao.', 'a'])
    expect(
      overview(
        task('late', { dueDate: '2026-12-01' }),
        task('now', { dueDate: today, priority: 'high' }),
        task('high', { priority: 'high' }),
      ),
    ).toEqual(['Bạn có 1 việc quá hạn, 1 việc đến hạn hôm nay và 1 việc ưu tiên cao.', 'now'])
  })

  it('mentions what is finished already', () => {
    const finished = task('a', { status: 'done', completedAt: new Date(2026, 11, 7, 9).toISOString() })
    expect(overview(finished)[0]).toBe('Không có việc nào cần xử lý ngay. Hôm nay đã xong 1 việc.')
  })
})
