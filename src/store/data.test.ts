import { beforeEach, describe, expect, it } from 'vitest'
import { createLocalStorage, DATA_KEY } from '../storage/localStorage'
import type { Task } from '../types'
import { createDataStore } from './createDataStore'

function memoryBackend() {
  const values = new Map<string, string>()
  return {
    full: false,
    getItem: (key: string) => values.get(key) ?? null,
    setItem(key: string, value: string) {
      if (this.full) throw new DOMException('full', 'QuotaExceededError')
      values.set(key, value)
    },
  }
}

const areaInput = { name: 'Công việc', color: 'blue', icon: 'briefcase' } as const
const projectInput = (areaId: string) =>
  ({ areaId, name: 'Web mới', description: '', status: 'active', dueDate: null }) as const

const task = (id: string, projectId: string | null): Task => ({
  id,
  projectId,
  title: id,
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: null,
  labels: [],
  checklist: [],
  completedAt: null,
  order: 1,
  createdAt: '2026-12-07T00:00:00.000Z',
  updatedAt: '2026-12-07T00:00:00.000Z',
  deletedAt: null,
})

let backend: ReturnType<typeof memoryBackend>
let storage: ReturnType<typeof createLocalStorage>
let store: ReturnType<typeof createDataStore>

beforeEach(async () => {
  backend = memoryBackend()
  storage = createLocalStorage(backend)
  store = createDataStore(storage)
  await store.getState().load()
})

async function addProject() {
  const area = (await store.getState().addArea(areaInput))!
  const project = (await store.getState().addProject(projectInput(area.id)))!
  return { area, project }
}

describe('data store', () => {
  it('keeps areas and projects after a reload', async () => {
    const { area, project } = await addProject()
    const reopened = createDataStore(createLocalStorage(backend))
    await reopened.getState().load()
    expect(reopened.getState().areas).toEqual([area])
    expect(reopened.getState().projects).toEqual([project])
  })

  it('does not lose what another tab saved in the meantime', async () => {
    const otherTab = createDataStore(createLocalStorage(backend))
    await otherTab.getState().load()
    await store.getState().addArea(areaInput)
    await otherTab.getState().addArea({ ...areaInput, name: 'Gia đình' })
    await store.getState().load()
    expect(store.getState().areas.map((a) => a.name)).toEqual(['Công việc', 'Gia đình'])
  })

  it('refuses to delete an area that still has projects', async () => {
    const { area, project } = await addProject()
    expect(await store.getState().deleteArea(area.id)).toBe(false)
    await store.getState().deleteProject(project.id, 'delete')
    expect(await store.getState().deleteArea(area.id)).toBe(true)
    expect(store.getState().areas).toEqual([])
  })

  it('keeps deleted records in storage, marked as deleted', async () => {
    const { project } = await addProject()
    await store.getState().deleteProject(project.id, 'delete')
    expect(store.getState().projects).toEqual([])
    expect((await storage.load()).projects[0].deletedAt).not.toBeNull()
  })

  it('moves the tasks of a deleted project to the Inbox, and only those', async () => {
    const { area, project } = await addProject()
    const other = (await store.getState().addProject(projectInput(area.id)))!
    await storage.put({ tasks: [task('a', project.id), task('b', other.id)] })
    await store.getState().load()
    await store.getState().deleteProject(project.id, 'move-to-inbox')
    expect(store.getState().tasks.map((t) => [t.id, t.projectId])).toEqual([
      ['a', null],
      ['b', other.id],
    ])
  })

  it('deletes the tasks together with the project when asked to', async () => {
    const { project } = await addProject()
    await storage.put({ tasks: [task('a', project.id), task('b', null)] })
    await store.getState().load()
    await store.getState().deleteProject(project.id, 'delete')
    expect(store.getState().tasks.map((t) => t.id)).toEqual(['b'])
  })

  it('reports a failed save and does not show the unsaved change', async () => {
    backend.full = true
    expect(await store.getState().addArea(areaInput)).toBeNull()
    expect(store.getState().areas).toEqual([])
    expect(store.getState().error).toContain('Chưa lưu được')
  })

  it('never overwrites data it cannot read', async () => {
    backend.setItem(DATA_KEY, '{broken')
    await store.getState().load()
    expect(store.getState().status).toBe('failed')
    await store.getState().addArea(areaInput)
    expect(backend.getItem(DATA_KEY)).toBe('{broken')
  })
})
