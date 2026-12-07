import { useData } from '../store/data'
import { useUi } from '../store/ui'
import { AreaForm } from './area/AreaForm'
import { DeleteArea } from './area/DeleteArea'
import { DeleteProject } from './project/DeleteProject'
import { ProjectForm } from './project/ProjectForm'
import { SearchDialog } from './search/SearchDialog'
import { SettingsDialog } from './settings/SettingsDialog'
import { SyncDialog } from './sync/SyncDialog'
import { TaskForm } from './task/TaskForm'

/** Shows the dialog that is currently open, if any. */
export function Dialogs() {
  const dialog = useUi((ui) => ui.dialog)
  const onClose = useUi((ui) => ui.closeDialog)
  const areas = useData((state) => state.areas)
  const projects = useData((state) => state.projects)
  if (!dialog) return null

  switch (dialog.type) {
    case 'area':
      return <AreaForm area={areas.find((a) => a.id === dialog.areaId)} onClose={onClose} />
    case 'project':
      return (
        <ProjectForm
          project={projects.find((p) => p.id === dialog.projectId)}
          areaId={dialog.areaId}
          onClose={onClose}
        />
      )
    case 'delete-area': {
      const area = areas.find((a) => a.id === dialog.areaId)
      return area ? <DeleteArea area={area} onClose={onClose} /> : null
    }
    case 'delete-project': {
      const project = projects.find((p) => p.id === dialog.projectId)
      return project ? <DeleteProject project={project} onClose={onClose} /> : null
    }
    case 'task':
      return <TaskForm onClose={onClose} />
    case 'search':
      return <SearchDialog onClose={onClose} />
    case 'settings':
      return <SettingsDialog onClose={onClose} />
    case 'sync':
      return <SyncDialog onClose={onClose} />
  }
}
