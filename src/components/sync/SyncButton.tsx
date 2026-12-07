import { Cloud, CloudAlert, CloudCheck, CloudOff, type LucideIcon, RefreshCw } from 'lucide-react'
import type { SyncState } from '../../storage/sync'
import { useSync } from '../../store/data'
import { useUi } from '../../store/ui'

const LOOK: Record<SyncState['phase'], { label: string; Icon: LucideIcon }> = {
  idle: { label: 'Chưa đồng bộ', Icon: CloudOff },
  pending: { label: 'Chờ đồng bộ', Icon: Cloud },
  syncing: { label: 'Đang đồng bộ', Icon: RefreshCw },
  synced: { label: 'Đã đồng bộ', Icon: CloudCheck },
  retrying: { label: 'Chờ kết nối', Icon: CloudOff },
  stopped: { label: 'Lỗi đồng bộ', Icon: CloudAlert },
}

/** Shows how the sync is doing; opens its dialog. */
export function SyncButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const phase = useSync((state) => state.phase)
  const openDialog = useUi((ui) => ui.openDialog)
  const { label, Icon } = LOOK[phase]
  return (
    <button
      type="button"
      aria-label={iconOnly ? label : undefined}
      title={label}
      onClick={() => openDialog({ type: 'sync' })}
      className={`flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm hover:bg-hover md:min-h-8 md:min-w-8 ${
        phase === 'stopped' ? 'text-danger' : 'text-muted hover:text-ink'
      }`}
    >
      <Icon
        size={iconOnly ? 20 : 16}
        aria-hidden
        className={phase === 'syncing' ? 'motion-safe:animate-spin' : ''}
      />
      {!iconOnly && label}
    </button>
  )
}
