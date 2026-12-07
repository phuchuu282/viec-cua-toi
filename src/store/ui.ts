import { create } from 'zustand'
import { dataStore } from './data'

export type DialogState =
  | { type: 'area'; areaId?: string }
  | { type: 'project'; projectId?: string; areaId?: string }
  | { type: 'delete-area'; areaId: string }
  | { type: 'delete-project'; projectId: string }
  | { type: 'task' }
  | { type: 'search' }
  | { type: 'settings' }
  | { type: 'sync' }

interface Ui {
  dialog: DialogState | null
  drawerOpen: boolean
  openDialog(dialog: DialogState): void
  closeDialog(): void
  setDrawerOpen(open: boolean): void
}

export const useUi = create<Ui>()((set) => ({
  dialog: null,
  drawerOpen: false,
  openDialog: (dialog) => set({ dialog, drawerOpen: false }),
  closeDialog: () => {
    dataStore.getState().dismissError()
    set({ dialog: null })
  },
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
}))
