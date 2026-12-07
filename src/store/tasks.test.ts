import { beforeEach, describe, expect, it } from 'vitest'
import { columnOf, progressOf } from '../lib/tasks'
import { createLocalStorage } from '../storage/localStorage'
import type { Task, TaskStatus } from '../types'
import { createDataStore } from './createDataStore'

let store: ReturnType<typeof createDataStore>
const data = () => store.getState()
const column = (status: TaskStatus, projectId: string | null = 'p') =>
  columnOf(data().tasks, projectId, status).map((task) => task.title)
const find = (title: string) => data().tasks.find((task) => task.title === title)!

async function add(...titles: string[]) {
  for (const title of titles) await data().addTask({ projectId: 'p', title })
}

beforeEach(async () => {
  const values = new Map<string, string>()
  const storage = createLocalStorage({
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  })
  const now = '2026-12-07T00:00:00.000Z'
  const project = { areaId: 'a', name: '', description: '', status: 'active', dueDate: null } as const
  await storage.put({
    projects: ['p', 'q'].map((id) => ({
      ...project, id, order: 1, createdAt: now, updatedAt: now, deletedAt: null,
    })),
  })
  store = createDataStore(storage)
  await data().load()
})

describe('tasks', () => {
  it('adds to the bottom of the column, with sensible defaults', async () => {
    await add('a', 'b')
    expect(column('todo')).toEqual(['a', 'b'])
    expect(find('b')).toMatchObject({ status: 'todo', priority: 'medium', completedAt: null })
  })

  it.each([
    [0, ['c', 'a', 'b', 'd']],
    [1, ['a', 'c', 'b', 'd']],
    [2, ['a', 'b', 'c', 'd']],
    [3, ['a', 'b', 'd', 'c']],
  ])('moves within a column to position %i', async (index, expected) => {
    await add('a', 'b', 'c', 'd')
    await data().moveTask(find('c').id, 'todo', index)
    expect(column('todo')).toEqual(expected)
  })

  it('moves to another column, between two others, changing only itself', async () => {
    await add('a', 'b', 'x')
    await data().moveTask(find('a').id, 'doing', 0)
    await data().moveTask(find('b').id, 'doing', 1)
    const before = find('a').updatedAt
    await data().moveTask(find('x').id, 'doing', 1)
    expect(column('doing')).toEqual(['a', 'x', 'b'])
    expect(column('todo')).toEqual([])
    expect(find('a').updatedAt).toBe(before)
  })

  it('still sorts correctly after very many moves into the same gap', async () => {
    await add('top', 'bottom', 'x', 'y')
    let expected: string[] = []
    for (let i = 0; i < 120; i++) {
      const title = i % 2 ? 'x' : 'y'
      await data().moveTask(find(title).id, 'todo', 1)
      expected = ['top', title, title === 'x' ? 'y' : 'x', 'bottom']
      if (i > 0) expect(column('todo')).toEqual(expected)
    }
  })

  it('records when a task was finished, and forgets it when reopened', async () => {
    await add('a')
    await data().moveTask(find('a').id, 'done', 0)
    const { completedAt } = find('a')
    expect(completedAt).not.toBeNull()
    await data().updateTask(find('a').id, { title: 'a2' })
    expect(find('a2').completedAt).toBe(completedAt)
    await data().updateTask(find('a2').id, { status: 'waiting' })
    expect(find('a2').completedAt).toBeNull()
  })

  it('puts a task at the end of its new project, and on top when finished', async () => {
    await add('a', 'b')
    await data().addTask({ projectId: 'q', title: 'q1' })
    await data().updateTask(find('a').id, { projectId: 'q' })
    expect(column('todo', 'q')).toEqual(['q1', 'a'])
    await data().updateTask(find('b').id, { status: 'done' })
    await data().addTask({ projectId: 'p', title: 'c' })
    await data().updateTask(find('c').id, { status: 'done' })
    expect(column('done')).toEqual(['c', 'b'])
  })

  it('deletes a task', async () => {
    await add('a', 'b')
    await data().deleteTask(find('a').id)
    expect(column('todo')).toEqual(['b'])
  })
})

it('shows 100% only when everything is finished', () => {
  const tasks = Array.from({ length: 300 }, (_, i) => ({ status: i ? 'done' : 'todo' }) as Task)
  expect(progressOf(tasks)).toEqual({ done: 299, total: 300, percent: 99 })
  expect(progressOf(tasks.slice(1)).percent).toBe(100)
  expect(progressOf([]).percent).toBe(0)
})
