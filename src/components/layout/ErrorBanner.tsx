import { X } from 'lucide-react'
import { useData } from '../../store/data'
import { IconButton } from '../ui/Button'

/** For failed saves outside any dialog, such as dragging a task. Dialogs show their own. */
export function ErrorBanner() {
  const error = useData((state) => state.error)
  const dismissError = useData((state) => state.dismissError)
  if (!error) return null
  return (
    <div
      role="alert"
      className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-md items-center gap-2 rounded-xl border border-danger bg-surface py-1 pr-1 pl-4 text-sm shadow-lg"
    >
      <p className="flex-1 py-2">{error}</p>
      <IconButton label="Đóng thông báo" onClick={dismissError}>
        <X size={16} />
      </IconButton>
    </div>
  )
}
