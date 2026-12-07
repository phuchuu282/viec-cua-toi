import { describe, expect, it } from 'vitest'
import type { Area, Project, Task } from '../types'
import { createSearch, fold } from './search'

const base = { order: 1, createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z', deletedAt: null }
const area: Area = { ...base, id: 'a', name: 'Gia đình', color: 'pink', icon: 'users' }
const project: Project = {
  ...base, id: 'p', areaId: 'a', name: 'Về quê ăn Tết', description: 'Đi tàu', status: 'active', dueDate: null,
}
const task = (id: string, title: string, more: Partial<Task> = {}): Task => ({
  ...base, id, title, projectId: null, description: '', status: 'todo', priority: 'medium',
  dueDate: null, labels: [], checklist: [], completedAt: null, ...more,
})

function search(query: string, tasks: Task[]) {
  const result = createSearch({ areas: [area], projects: [project], tasks })(query)
  return { tasks: result.tasks.map((t) => t.id), projects: result.projects.map((p) => p.id) }
}

describe('search', () => {
  it('ignores accents and capitals, also in letters typed as base plus mark', () => {
    expect(fold('Đặt VÉ')).toBe('dat ve')
    expect(search('dat ve', [task('1', 'Đặt vé tàu')]).tasks).toEqual(['1'])
    expect(search('ĐẶT', [task('1', 'Đặt vé tàu'.normalize('NFD'))]).tasks).toEqual(['1'])
  })

  it('needs every word, in any order and any field', () => {
    const tasks = [
      task('1', 'Mua quà', { description: 'cho mẹ' }),
      task('2', 'Mua rau'),
      task('3', 'Gói hàng', { labels: ['Quà'], checklist: [{ id: 'c', text: 'mua giấy', done: false }] }),
    ]
    expect(search('quà mua', tasks).tasks.toSorted()).toEqual(['1', '3'])
    expect(search('mẹ mua', tasks).tasks).toEqual(['1'])
  })

  it('finds tasks by their project and area, after those with the word in the title', () => {
    const tasks = [task('1', 'Đặt vé', { projectId: 'p' }), task('2', 'Tết dương lịch'), task('3', 'Khác')]
    expect(search('tet', tasks)).toEqual({ tasks: ['2', '1'], projects: ['p'] })
    expect(search('gia dinh', tasks)).toEqual({ tasks: ['1'], projects: ['p'] })
  })

  it('puts open tasks before finished ones, then the latest edit first', () => {
    const tasks = [
      task('done', 'Báo cáo', { status: 'done', updatedAt: '2026-12-09T00:00:00.000Z' }),
      task('old', 'Báo cáo'),
      task('new', 'Báo cáo', { updatedAt: '2026-12-05T00:00:00.000Z' }),
    ]
    expect(search('báo cáo', tasks).tasks).toEqual(['new', 'old', 'done'])
  })

  it('finds nothing for an empty query', () => {
    expect(search('   ', [task('1', 'Việc')])).toEqual({ tasks: [], projects: [] })
  })
})
