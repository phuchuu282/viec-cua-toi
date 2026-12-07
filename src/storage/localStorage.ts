import type { AppData } from '../types'
import { emptyData, parseData, serializeData } from './format'
import { type Storage, StorageError } from './Storage'

export const DATA_KEY = 'qlcv:data'

type Backend = Pick<globalThis.Storage, 'getItem' | 'setItem'>

export interface LocalStorage extends Storage {
  /**
   * Read, change and write in one go, with nothing able to come in between.
   * Returning the same object means "no change".
   */
  update(change: (current: AppData) => AppData): AppData
}

function upsert<T extends { id: string }>(current: T[], changes: T[] = []): T[] {
  const byId = new Map(current.map((record) => [record.id, record]))
  for (const record of changes) byId.set(record.id, record)
  return [...byId.values()]
}

export function createLocalStorage(backend: Backend = window.localStorage): LocalStorage {
  function read(): AppData {
    const raw = backend.getItem(DATA_KEY)
    return raw === null ? emptyData() : parseData(raw, 'trên máy này')
  }

  function update(change: (current: AppData) => AppData): AppData {
    // Always start from what is stored: another tab may have saved since we loaded.
    const current = read()
    const next = change(current)
    if (next === current) return current
    try {
      backend.setItem(DATA_KEY, serializeData(next))
    } catch {
      throw new StorageError('Trình duyệt không cho lưu thêm dữ liệu (có thể đã đầy).')
    }
    return next
  }

  return {
    update,

    async load() {
      return read()
    },

    async put(changes) {
      update((current) => ({
        areas: upsert(current.areas, changes.areas),
        projects: upsert(current.projects, changes.projects),
        tasks: upsert(current.tasks, changes.tasks),
      }))
    },

    subscribe(onChange) {
      const listener = (event: StorageEvent) => {
        // key is null when the whole localStorage was cleared
        if (event.key === DATA_KEY || event.key === null) onChange()
      }
      window.addEventListener('storage', listener)
      return () => window.removeEventListener('storage', listener)
    },
  }
}
