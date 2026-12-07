import {
  ChevronRight, Circle, CircleCheck, CirclePause, Ellipsis, type LucideIcon, Pencil, Plus, Search,
  Settings, SquareCheckBig, Trash2,
} from 'lucide-react'
import { NavLink } from 'react-router'
import { agendaOf, inboxOf } from '../../lib/agenda'
import { areaColor } from '../../lib/areaLook'
import { projectsOf } from '../../lib/projects'
import { useData } from '../../store/data'
import { useSettings } from '../../store/settings'
import { useToday } from '../../store/today'
import { useUi } from '../../store/ui'
import type { Area, Project } from '../../types'
import { AreaIcon } from '../area/AreaIcon'
import { SyncButton } from '../sync/SyncButton'
import { IconButton } from '../ui/Button'
import { Menu } from '../ui/Menu'
import { AddMenu } from './AddMenu'
import { PAGES } from './pages'
import { SEARCH_KEYS } from './useShortcuts'

const linkClass =
  'group flex items-center gap-2.5 rounded-lg px-2.5 text-sm hover:bg-hover aria-[current=page]:bg-tint aria-[current=page]:font-medium aria-[current=page]:text-accent-ink'

interface PageLinkProps {
  to: string
  label: string
  Icon: LucideIcon
  /** How many tasks are waiting there. */
  count?: number
}

function PageLink({ to, label, Icon, count = 0 }: PageLinkProps) {
  const setDrawerOpen = useUi((ui) => ui.setDrawerOpen)
  return (
    <NavLink to={to} end onClick={() => setDrawerOpen(false)} className={`${linkClass} min-h-11 md:min-h-10`}>
      <Icon size={18} aria-hidden className="text-muted group-aria-[current=page]:text-accent-ink" />
      <span className="flex-1">{label}</span>
      {count > 0 && (
        <span className="rounded-md bg-hover px-1.5 text-xs/5 font-normal text-muted tabular-nums group-aria-[current=page]:bg-transparent group-aria-[current=page]:text-accent-ink">
          {count}
          <span className="sr-only"> việc</span>
        </span>
      )}
    </NavLink>
  )
}

const STATUS_ICON = { active: Circle, paused: CirclePause, done: CircleCheck }

function ProjectLink({ project, area }: { project: Project; area: Area }) {
  const setDrawerOpen = useUi((ui) => ui.setDrawerOpen)
  const Icon = STATUS_ICON[project.status]
  const active = project.status === 'active'
  return (
    <NavLink
      to={`/du-an/${project.id}`}
      onClick={() => setDrawerOpen(false)}
      title={project.name}
      className={`${linkClass} min-h-11 md:min-h-8`}
    >
      <Icon
        size={14}
        aria-hidden
        className="shrink-0 text-muted"
        style={active ? { color: areaColor(area.color) } : undefined}
      />
      <span className={`truncate ${active ? '' : 'text-muted group-aria-[current=page]:text-accent-ink'}`}>{project.name}</span>
    </NavLink>
  )
}

function AreaSection({ area }: { area: Area }) {
  const projects = projectsOf(area.id, useData((state) => state.projects))
  const collapsed = useSettings((settings) => settings.collapsedAreas.includes(area.id))
  const toggleArea = useSettings((settings) => settings.toggleArea)
  const openDialog = useUi((ui) => ui.openDialog)
  // With a mouse the actions appear on hover; on touch screens they are always there.
  const actionClass =
    'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100'

  return (
    <li>
      <div className="group flex items-center rounded-lg hover:bg-hover">
        <button
          type="button"
          aria-expanded={!collapsed}
          title={area.name}
          onClick={() => toggleArea(area.id)}
          className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left text-sm font-medium md:min-h-8"
        >
          <AreaIcon area={area} />
          <span className="truncate">{area.name}</span>
          <ChevronRight
            size={14}
            aria-hidden
            className={`shrink-0 text-muted transition-transform motion-reduce:transition-none ${collapsed ? '' : 'rotate-90'}`}
          />
        </button>
        <IconButton
          label={`Thêm dự án vào ${area.name}`}
          onClick={() => openDialog({ type: 'project', areaId: area.id })}
          className={actionClass}
        >
          <Plus size={16} />
        </IconButton>
        <Menu
          items={[
            {
              label: 'Sửa lĩnh vực',
              icon: Pencil,
              onSelect: () => openDialog({ type: 'area', areaId: area.id }),
            },
            {
              label: 'Xóa lĩnh vực',
              icon: Trash2,
              danger: true,
              onSelect: () => openDialog({ type: 'delete-area', areaId: area.id }),
            },
          ]}
          trigger={(props) => (
            <IconButton label={`Tùy chọn cho ${area.name}`} className={actionClass} {...props}>
              <Ellipsis size={16} />
            </IconButton>
          )}
        />
      </div>
      {!collapsed && projects.length > 0 && (
        <ul className="mb-2 ml-4 border-l border-line pl-2">
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectLink project={project} area={area} />
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

export function Sidebar() {
  const areas = useData((state) => state.areas).toSorted((a, b) => a.order - b.order)
  const tasks = useData((state) => state.tasks)
  const projects = useData((state) => state.projects)
  const { overdue, dueToday, important } = agendaOf(tasks, projects, useToday())
  const openDialog = useUi((ui) => ui.openDialog)
  const counts: Record<string, number> = {
    '/': overdue.length + dueToday.length + important.length,
    '/inbox': inboxOf(tasks).open.length,
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pl-5">
        <span className="flex items-center gap-2 font-semibold">
          <SquareCheckBig size={20} aria-hidden className="text-accent-ink" />
          Việc của tôi
        </span>
        <AddMenu />
      </div>
      <button
        type="button"
        onClick={() => openDialog({ type: 'search' })}
        className="mx-3 mb-3 flex min-h-11 items-center gap-2.5 rounded-lg border border-line px-2.5 text-sm text-muted hover:bg-hover md:min-h-9"
      >
        <Search size={16} aria-hidden />
        Tìm kiếm
        <kbd className="ml-auto hidden rounded border border-line px-1.5 font-sans text-xs pointer-fine:block">
          {SEARCH_KEYS}
        </kbd>
      </button>
      <nav aria-label="Điều hướng chính" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-0.5">
          {PAGES.map((page) => (
            <PageLink key={page.to} {...page} count={counts[page.to]} />
          ))}
        </div>
        <h2 className="mt-5 mb-1 px-2 text-sm text-muted">Lĩnh vực</h2>
        {areas.length === 0 ? (
          <p className="px-2 text-sm text-muted">Chưa có lĩnh vực nào.</p>
        ) : (
          <ul className="space-y-0.5">
            {areas.map((area) => (
              <AreaSection key={area.id} area={area} />
            ))}
          </ul>
        )}
      </nav>
      <div className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <SyncButton />
        <IconButton label="Cài đặt" onClick={() => openDialog({ type: 'settings' })}>
          <Settings size={17} />
        </IconButton>
      </div>
    </div>
  )
}
