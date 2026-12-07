import type { AppData } from '../types'
import { StorageError } from './Storage'

/** Raise this when a change to the data would confuse an older version of the app. */
const VERSION = 1

export const emptyData = (): AppData => ({ areas: [], projects: [], tasks: [] })

/** `place` says where the text came from, for messages to the user. */
export function parseData(raw: string, place: string): AppData {
  let parsed: (Partial<AppData> & { version?: number }) | null
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new StorageError(`Dữ liệu ${place} bị hỏng nên không đọc được.`)
  }
  if (typeof parsed?.version === 'number' && parsed.version > VERSION) {
    throw new StorageError(
      `Dữ liệu ${place} thuộc phiên bản app mới hơn. Hãy tải lại trang để cập nhật app.`,
    )
  }
  if (parsed?.version !== VERSION) {
    throw new StorageError(`Dữ liệu ${place} không đúng định dạng của app.`)
  }
  const { areas = [], projects = [], tasks = [] } = parsed
  return { areas, projects, tasks }
}

export function serializeData(data: AppData, indent?: number): string {
  return JSON.stringify({ version: VERSION, ...data }, null, indent)
}
