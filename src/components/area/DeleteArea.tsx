import { useData } from '../../store/data'
import type { Area } from '../../types'
import { Button } from '../ui/Button'
import { Modal, ModalActions } from '../ui/Modal'

export function DeleteArea({ area, onClose }: { area: Area; onClose(): void }) {
  const projectCount = useData(
    (state) => state.projects.filter((project) => project.areaId === area.id).length,
  )
  const deleteArea = useData((state) => state.deleteArea)

  if (projectCount > 0) {
    return (
      <Modal title="Chưa xóa được lĩnh vực" onClose={onClose}>
        <p className="text-sm">
          “{area.name}” còn {projectCount} dự án. Hãy chuyển các dự án sang lĩnh vực khác hoặc xóa
          chúng trước.
        </p>
        <ModalActions>
          <Button data-autofocus variant="primary" onClick={onClose}>
            Đã hiểu
          </Button>
        </ModalActions>
      </Modal>
    )
  }

  return (
    <Modal title="Xóa lĩnh vực?" onClose={onClose}>
      <p className="text-sm">“{area.name}” sẽ bị xóa. Lĩnh vực này không có dự án nào.</p>
      <ModalActions>
        <Button data-autofocus onClick={onClose}>
          Hủy
        </Button>
        <Button
          variant="danger"
          onClick={async () => {
            if (await deleteArea(area.id)) onClose()
          }}
        >
          Xóa lĩnh vực
        </Button>
      </ModalActions>
    </Modal>
  )
}
