import { createLocalStorage } from './localStorage'
import type { Storage } from './Storage'
import { createSync } from './sync'

const local = createLocalStorage()

export const sync = createSync({ local })

// Swap the implementation here; nothing else in the app knows which one is used.
export const storage: Storage = {
  load: local.load,
  async put(changes) {
    await local.put(changes)
    sync.localChanged()
  },
  subscribe(onChange) {
    const stopLocal = local.subscribe(onChange)
    const stopRemote = sync.onRemoteChange(onChange)
    return () => {
      stopLocal()
      stopRemote()
    }
  },
}

export { type Storage, StorageError } from './Storage'
