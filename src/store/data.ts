import { useStore } from 'zustand'
import { storage, sync } from '../storage'
import type { SyncState } from '../storage/sync'
import { createDataStore, type DataState } from './createDataStore'

export const dataStore = createDataStore(storage)

export function useData<T>(selector: (state: DataState) => T): T {
  return useStore(dataStore, selector)
}

export function useSync<T>(selector: (state: SyncState) => T): T {
  return useStore(sync.state, selector)
}

/** Load once at startup and follow changes made in other tabs and on other devices. */
export function startData(): () => void {
  void dataStore.getState().load()
  const stopFollowing = storage.subscribe(() => void dataStore.getState().load())
  const stopSync = sync.start()
  return () => {
    stopFollowing()
    stopSync()
  }
}
