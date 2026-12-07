import { FolderPlus, Plus, Shapes, SquareCheck } from 'lucide-react'
import { useUi } from '../../store/ui'
import { Button } from '../ui/Button'
import { Menu } from '../ui/Menu'

export function AddMenu() {
  const openDialog = useUi((ui) => ui.openDialog)
  return (
    <Menu
      items={[
        { label: 'Việc mới', icon: SquareCheck, onSelect: () => openDialog({ type: 'task' }) },
        { label: 'Dự án mới', icon: FolderPlus, onSelect: () => openDialog({ type: 'project' }) },
        { label: 'Lĩnh vực mới', icon: Shapes, onSelect: () => openDialog({ type: 'area' }) },
      ]}
      trigger={(props) => (
        <Button variant="primary" {...props}>
          <Plus size={16} />
          Thêm
        </Button>
      )}
    />
  )
}
