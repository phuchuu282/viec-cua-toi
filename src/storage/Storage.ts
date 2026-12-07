import type { AppData } from '../types'

/**
 * The only door between the app and wherever the data lives.
 * Everything is async, so a remote implementation fits without touching the UI.
 */
export interface Storage {
  /** Every record, deleted ones included. */
  load(): Promise<AppData>
  /**
   * Insert or replace the given records by id and leave all others alone.
   * Records passed in one call are saved together or not at all.
   */
  put(changes: Partial<AppData>): Promise<void>
  /** Called when the data changed somewhere else. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void
}

export class StorageError extends Error {}
