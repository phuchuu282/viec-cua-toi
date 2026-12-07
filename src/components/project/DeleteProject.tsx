import { useLocation, useNavigate } from 'react-router'
import { useData } from '../../store/data'
import type { Project } from '../../types'
import { Button } from '../ui/Button'
import { Modal, ModalActions } from '../ui/Modal'

export function DeleteProject({ project, onClose }: { project: Project; onClose(): void }) {
  const taskCount = useData(
    (state) => state.tasks.filter((task) => task.projectId === project.id).length,
  )
  const deleteProject = useData((state) => state.deleteProject)
  const navigate = useNavigate()
  const { pathname } = useLocation()

  async function remove(tasks: 'move-to-inbox' | 'delete') {
    if (!(await deleteProject(project.id, tasks))) return
    onClose()
    if (pathname === `/du-an/${project.id}`) navigate('/du-an', { replace: true })
  }

  if (taskCount > 0) {
    return (
      <Modal title="Xóa dự án?" onClose={onClose}>
        <p className="text-sm">
          “{project.name}” còn {taskCount} việc. Bạn muốn làm gì với chúng?
        </p>
        <div className="mt-6 grid gap-2">
          <Button onClick={() => remove('move-to-inbox')}>
            Xóa dự án, chuyển {taskCount} việc về Inbox
          </Button>
          <Button variant="danger" onClick={() => remove('delete')}>
            Xóa dự án và cả {taskCount} việc
          </Button>
          <Button data-autofocus variant="ghost" onClick={onClose}>
            Hủy
          </Button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal title="Xóa dự án?" onClose={onClose}>
      <p className="text-sm">“{project.name}” sẽ bị xóa. Dự án này chưa có việc nào.</p>
      <ModalActions>
        <Button data-autofocus onClick={onClose}>
          Hủy
        </Button>
        <Button variant="danger" onClick={() => remove('delete')}>
          Xóa dự án
        </Button>
      </ModalActions>
    </Modal>
  )
}
