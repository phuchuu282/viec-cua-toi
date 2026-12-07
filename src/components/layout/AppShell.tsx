import { Menu as MenuIcon, Search } from 'lucide-react'
import { useCallback, useEffect } from 'react'
import { Outlet } from 'react-router'
import { useUi } from '../../store/ui'
import { Dialogs } from '../Dialogs'
import { SyncButton } from '../sync/SyncButton'
import { TaskPanel } from '../task/TaskPanel'
import { IconButton } from '../ui/Button'
import { useShowModal } from '../ui/useShowModal'
import { AddMenu } from './AddMenu'
import { ErrorBanner } from './ErrorBanner'
import { Sidebar } from './Sidebar'
import { useShortcuts } from './useShortcuts'

/** The sidebar on phones: slides in over the page. */
function Drawer({ onClose }: { onClose(): void }) {
  const ref = useShowModal()
  useEffect(() => {
    // Widening the window brings the fixed sidebar back, so this one has to go.
    const wide = window.matchMedia('(min-width: 48rem)')
    wide.addEventListener('change', onClose)
    return () => wide.removeEventListener('change', onClose)
  }, [onClose])

  return (
    <dialog
      ref={ref}
      aria-label="Danh mục"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="drawer h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-side text-ink backdrop:bg-backdrop"
    >
      <Sidebar />
    </dialog>
  )
}

export function AppShell() {
  const drawerOpen = useUi((ui) => ui.drawerOpen)
  const setDrawerOpen = useUi((ui) => ui.setDrawerOpen)
  const openDialog = useUi((ui) => ui.openDialog)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [setDrawerOpen])
  useShortcuts()

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-72 shrink-0 border-r border-line bg-side md:block">
        <Sidebar />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line bg-side p-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:hidden">
          <IconButton label="Mở danh mục" onClick={() => setDrawerOpen(true)}>
            <MenuIcon size={20} />
          </IconButton>
          <div className="flex items-center gap-1">
            <IconButton label="Tìm kiếm" onClick={() => openDialog({ type: 'search' })}>
              <Search size={20} />
            </IconButton>
            <SyncButton iconOnly />
            <AddMenu />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-9">
          <Outlet />
        </main>
      </div>
      {drawerOpen && <Drawer onClose={closeDrawer} />}
      <TaskPanel />
      <Dialogs />
      <ErrorBanner />
    </div>
  )
}
