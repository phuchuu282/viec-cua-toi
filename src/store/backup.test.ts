import { beforeEach, describe, expect, it } from 'vitest'
import { createLocalStorage } from '../storage/localStorage'
import { mergeData } from '../storage/merge'
import type { AppData } from '../types'
import { createBackup, readBackup } from './backup'
import { createDataStore } from './createDataStore'

function memoryBackend() {
  const values = new Map<string, string>()
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
  }
}

let storage: ReturnType<typeof createLocalStorage>
let store: ReturnType<typeof createDataStore>
let projectId: string

beforeEach(async () => {
  storage = createLocalStorage(memoryBackend())
  store = createDataStore(storage)
  await store.getState().load()
  const area = (await store.getState().addArea({ name: 'Nhà', color: 'blue', icon: 'house' }))!
  const project = (await store.getState().addProject({
    areaId: area.id, name: 'Sửa bếp', description: '', status: 'active', dueDate: '2026-12-31',
  }))!
  projectId = project.id
  await store.getState().addTask({
    title: 'Gọi thợ', projectId, labels: ['Gấp'], checklist: [{ id: 'c', text: 'Hỏi giá', done: true }],
  })
  await store.getState().addTask({ title: 'Mua sơn' })
})

const backup = () => readBackup(createBackup(store.getState(), '2026-12-07').text)
const titles = () => store.getState().tasks.map((task) => task.title).toSorted()
const taskNamed = (title: string) => store.getState().tasks.find((task) => task.title === title)!
const names = ({ areas, projects, tasks }: AppData) => [
  areas.map((area) => area.name),
  projects.map((project) => project.name),
  tasks.map((task) => task.title).toSorted(),
]

describe('backup file', () => {
  it('gives back exactly what was saved', () => {
    const { areas, projects, tasks } = store.getState()
    expect(backup()).toEqual({ areas, projects, tasks })
    expect(createBackup(store.getState(), '2026-12-07').name).toBe('viec-cua-toi-2026-12-07.json')
  })

  it('leaves deleted records out of a file that has them', async () => {
    await store.getState().deleteTask(taskNamed('Mua sơn').id)
    const raw = JSON.stringify({ version: 1, ...(await storage.load()) })
    expect(readBackup(raw).tasks.map((task) => task.title)).toEqual(['Gọi thợ'])
  })

  it.each([
    ['not JSON', 'xin chào'],
    ['another JSON file', '{"name":"khác"}'],
    ['null', 'null'],
    ['a newer app', '{"version":99,"tasks":[]}'],
    ['tasks that are no list', '{"version":1,"tasks":{"length":1}}'],
    ['a list with nothing in it', '{"version":1,"tasks":[null]}'],
  ])('refuses %s', (_name, raw) => {
    expect(() => readBackup(raw)).toThrow(/file/i)
  })

  it.each([
    { title: '' },
    { title: 5 },
    { status: 'toString' },
    { priority: 'urgent' },
    { dueDate: '2026-02-31' },
    { dueDate: '07/12/2026' },
    { updatedAt: '2026-12-07' },
    { labels: 'Gấp' },
    { checklist: [{ id: 'c', text: 'x' }] },
    { order: null },
    { id: undefined },
  ])('refuses a task with %j', (broken) => {
    const data = backup()
    const tasks = [{ ...data.tasks[0], ...broken }]
    expect(() => readBackup(JSON.stringify({ version: 1, ...data, tasks }))).toThrow('định dạng')
  })

  it('refuses the same id twice, and projects without an area', () => {
    const data = backup()
    const raw = (changes: object) => JSON.stringify({ version: 1, ...data, ...changes })
    expect(() => readBackup(raw({ tasks: [data.tasks[0], data.tasks[0]] }))).toThrow('định dạng')
    expect(() => readBackup(raw({ areas: [] }))).toThrow('thiếu lĩnh vực')
  })
})

describe('restoring', () => {
  it('adds what is missing and leaves the rest alone', async () => {
    const saved = backup()
    await store.getState().deleteProject(projectId, 'delete')
    await store.getState().updateTask(taskNamed('Mua sơn').id, { title: 'Mua sơn trắng' })
    await store.getState().addTask({ title: 'Việc mới' })

    expect((await store.getState().compareBackup(saved))?.add).toEqual({ added: 2, changed: 0, removed: 0 })
    expect(await store.getState().restoreBackup(saved, 'add')).toBe(true)
    expect(titles()).toEqual(['Gọi thợ', 'Mua sơn trắng', 'Việc mới'])
    expect(taskNamed('Gọi thợ')).toMatchObject({ projectId, labels: ['Gấp'] })
  })

  it('replaces everything when asked to, and that can be undone', async () => {
    const saved = backup()
    await store.getState().deleteTask(taskNamed('Gọi thợ').id)
    await store.getState().updateTask(taskNamed('Mua sơn').id, { title: 'Mua sơn trắng' })
    await store.getState().addTask({ title: 'Việc mới' })
    const before = backup()

    expect((await store.getState().compareBackup(saved))?.replace).toEqual({ added: 1, changed: 1, removed: 1 })
    await store.getState().restoreBackup(saved, 'replace')
    expect(titles()).toEqual(['Gọi thợ', 'Mua sơn'])
    await store.getState().restoreBackup(before, 'replace')
    expect(titles()).toEqual(['Mua sơn trắng', 'Việc mới'])
  })

  it('changes nothing when the backup is the same', async () => {
    const before = await storage.load()
    const none = { added: 0, changed: 0, removed: 0 }
    expect(await store.getState().compareBackup(backup())).toEqual({ add: none, replace: none })
    await store.getState().restoreBackup(backup(), 'replace')
    expect(await storage.load()).toEqual(before)
  })

  it('also wins on another device, even if that one had the deletion or a later edit', async () => {
    const saved = backup()
    await store.getState().deleteTask(taskNamed('Gọi thợ').id)
    await store.getState().updateTask(taskNamed('Mua sơn').id, { title: 'Mua sơn trắng' })
    const otherDevice = await storage.load()
    await store.getState().restoreBackup(saved, 'replace')
    const merged = mergeData(otherDevice, await storage.load()).data
    expect(names(readBackup(JSON.stringify({ version: 1, ...merged })))).toEqual(names(saved))
  })
})
