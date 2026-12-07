import { beforeEach, describe, expect, it } from 'vitest'
import { createDataStore } from '../store/createDataStore'
import { createFakeGitHub } from './fakeGitHub'
import { openGitHub, parseRepo } from './github'
import { createLocalStorage, DATA_KEY } from './localStorage'
import { createSync } from './sync'

const connection = { repo: 'toi/du-lieu', token: 'good-token' }
const areaInput = { name: 'Công việc', color: 'blue', icon: 'briefcase' } as const
const projectInput = (areaId: string, name = 'Web mới') =>
  ({ areaId, name, description: '', status: 'active', dueDate: null }) as const

let github: ReturnType<typeof createFakeGitHub>

function createDevice() {
  const values = new Map<string, string>()
  const backend = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  }
  const local = createLocalStorage(backend)
  const sync = createSync({
    local,
    settings: backend,
    open: (target) => openGitHub(target, github.fetch),
  })
  const store = createDataStore(local)
  sync.onRemoteChange(() => void store.getState().load())
  return {
    backend,
    local,
    sync,
    data: () => store.getState(),
    names: () => store.getState().areas.map((area) => area.name).sort(),
  }
}

async function connectedDevice() {
  const device = createDevice()
  await device.data().load()
  await device.sync.connect(connection)
  await device.data().load()
  return device
}

beforeEach(() => {
  github = createFakeGitHub()
})

describe('sync between two devices', () => {
  it('brings edits from one device to the other, both ways', async () => {
    const pc = await connectedDevice()
    const phone = await connectedDevice()
    const area = (await pc.data().addArea(areaInput))!
    await pc.sync.syncNow()
    await phone.sync.syncNow()
    expect(phone.names()).toEqual(['Công việc'])

    await phone.data().updateArea(area.id, { ...areaInput, name: 'Kinh doanh ở Đà Nẵng' })
    await phone.sync.syncNow()
    await pc.sync.syncNow()
    expect(pc.names()).toEqual(['Kinh doanh ở Đà Nẵng'])
  })

  it('combines what both had before they were connected', async () => {
    const pc = createDevice()
    await pc.data().addArea(areaInput)
    const phone = createDevice()
    await phone.data().addArea({ ...areaInput, name: 'Gia đình' })
    await pc.sync.connect(connection)
    await phone.sync.connect(connection)
    await pc.sync.syncNow()
    await Promise.all([pc.data().load(), phone.data().load()])
    expect(pc.names()).toEqual(['Công việc', 'Gia đình'])
    expect(phone.names()).toEqual(['Công việc', 'Gia đình'])
  })

  it('does not bring a deleted record back', async () => {
    const pc = await connectedDevice()
    const area = (await pc.data().addArea(areaInput))!
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    expect(phone.names()).toEqual(['Công việc'])
    await pc.data().deleteArea(area.id)
    await pc.sync.syncNow()
    await phone.sync.syncNow()
    await pc.sync.syncNow()
    expect(phone.names()).toEqual([])
    expect(pc.names()).toEqual([])
  })

  it('loses nothing when the other device uploads at the same moment', async () => {
    const pc = await connectedDevice()
    const phone = await connectedDevice()
    await pc.data().addArea(areaInput)
    await phone.data().addArea({ ...areaInput, name: 'Gia đình' })
    github.beforeWrite = () => phone.sync.syncNow()
    await pc.sync.syncNow()
    await phone.sync.syncNow()
    expect(pc.names()).toEqual(['Công việc', 'Gia đình'])
    expect(phone.names()).toEqual(['Công việc', 'Gia đình'])
  })

  it('keeps an edit made while an upload is under way', async () => {
    const pc = await connectedDevice()
    await pc.data().addArea(areaInput)
    github.beforeWrite = async () => {
      await pc.data().addArea({ ...areaInput, name: 'Gia đình' })
      pc.sync.localChanged()
    }
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    expect(phone.names()).toEqual(['Công việc', 'Gia đình'])
  })

  it('lets a new edit win over one from a device whose clock runs ahead', async () => {
    const pc = await connectedDevice()
    const area = (await pc.data().addArea(areaInput))!
    const future = new Date(Date.now() + 3_600_000).toISOString()
    await pc.local.put({ areas: [{ ...area, name: 'Từ tương lai', updatedAt: future }] })
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    await phone.data().updateArea(area.id, { ...areaInput, name: 'Sửa sau' })
    await phone.sync.syncNow()
    await pc.sync.syncNow()
    expect(pc.names()).toEqual(['Sửa sau'])
  })

  it('keeps an area visible when it was deleted while the other device added a project', async () => {
    const pc = await connectedDevice()
    const area = (await pc.data().addArea(areaInput))!
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    await pc.data().deleteArea(area.id)
    await phone.data().addProject(projectInput(area.id))
    await pc.sync.syncNow()
    await phone.sync.syncNow()
    await pc.sync.syncNow()
    for (const device of [pc, phone]) {
      expect(device.names()).toEqual(['Công việc'])
      expect(device.data().projects).toHaveLength(1)
    }
  })

  it('uploads nothing when there is nothing new', async () => {
    const pc = await connectedDevice()
    await pc.data().addArea(areaInput)
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    const versions = github.versions.length
    await pc.sync.syncNow()
    await phone.sync.syncNow()
    expect(github.versions).toHaveLength(versions)
  })

  it('reads files above the 1 MB limit of the normal answer', async () => {
    const pc = await connectedDevice()
    const area = (await pc.data().addArea(areaInput))!
    await pc.data().addProject({ ...projectInput(area.id), description: 'ệ'.repeat(400_000) })
    await pc.sync.syncNow()
    const phone = await connectedDevice()
    expect(phone.data().projects[0].description).toHaveLength(400_000)
  })
})

describe('when something is wrong', () => {
  it('keeps working offline and catches up later', async () => {
    const pc = await connectedDevice()
    github.offline = true
    await pc.data().addArea(areaInput)
    await pc.sync.syncNow()
    expect(pc.sync.state.getState().phase).toBe('retrying')
    expect(pc.names()).toEqual(['Công việc'])
    github.offline = false
    await pc.sync.syncNow()
    expect(pc.sync.state.getState()).toMatchObject({ phase: 'synced', message: null })
    expect(github.versions.at(-1)).toContain('Công việc')
  })

  it.each([
    ['a wrong token', { ...connection, token: 'bad' }, /không nhận mã/],
    ['an unknown repository', { ...connection, repo: 'toi/khac' }, /Không thấy kho/],
  ])('does not connect with %s', async (_name, wrong, message) => {
    const pc = createDevice()
    await expect(pc.sync.connect(wrong)).rejects.toThrow(message)
    expect(pc.sync.state.getState().repo).toBeNull()
    expect(pc.backend.getItem('qlcv:github')).toBeNull()
  })

  it('refuses a public repository before sending anything', async () => {
    github.isPrivate = false
    const pc = createDevice()
    await pc.data().addArea(areaInput)
    await expect(pc.sync.connect(connection)).rejects.toThrow(/công khai/)
    expect(github.versions).toEqual([])
  })

  it('explains a token that may only read', async () => {
    github.readOnly = true
    await expect(createDevice().sync.connect(connection)).rejects.toThrow(/Read and write/)
  })

  it.each([
    ['broken', '{hỏng', /bị hỏng/],
    ['newer', '{"version":99}', /mới hơn/],
    ['foreign', '{"hello":1}', /không đúng định dạng/],
  ])('never overwrites %s data on GitHub', async (_name, raw, message) => {
    const pc = await connectedDevice()
    github.versions.push(raw)
    await pc.data().addArea(areaInput)
    await pc.sync.syncNow()
    expect(pc.sync.state.getState().phase).toBe('stopped')
    expect(pc.sync.state.getState().message).toMatch(message)
    expect(github.versions.at(-1)).toBe(raw)
    expect(pc.names()).toEqual(['Công việc'])
  })

  it('forgets the token but keeps the data when disconnecting', async () => {
    const pc = await connectedDevice()
    await pc.data().addArea(areaInput)
    pc.sync.disconnect()
    expect(pc.backend.getItem('qlcv:github')).toBeNull()
    expect(pc.backend.getItem(DATA_KEY)).toContain('Công việc')
  })
})

it.each([
  ['toi/du-lieu', 'toi/du-lieu'],
  [' https://github.com/toi/du-lieu ', 'toi/du-lieu'],
  ['github.com/toi/du.lieu.git', 'toi/du.lieu'],
  ['https://github.com/toi/du-lieu/', 'toi/du-lieu'],
  ['du-lieu', null],
  ['https://example.com/toi/du-lieu', null],
  ['toi/du-lieu/tree/main', null],
])('parseRepo(%s)', (input, expected) => {
  expect(parseRepo(input)).toBe(expected)
})
