import {
  CircleCheck, FolderPlus, Inbox, type LucideIcon, Search, Settings, Shapes, SquareCheck,
} from 'lucide-react'
import { type KeyboardEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { PROJECT_STATUS } from '../../lib/projects'
import { createSearch, fold, hasWords, wordsOf } from '../../lib/search'
import { useData } from '../../store/data'
import { useUi } from '../../store/ui'
import { AreaIcon } from '../area/AreaIcon'
import { PAGES } from '../layout/pages'
import { useTaskPanel } from '../task/useTaskPanel'
import { Button } from '../ui/Button'
import { useShowModal } from '../ui/useShowModal'

/** More than this is quicker to find by typing another word. */
const MAX_TASKS = 30

interface Option {
  id: string
  icon: ReactNode
  label: string
  detail?: string
  finished?: boolean
  shortcut?: string
  run(): void
}

interface Group {
  title: string
  options: Option[]
  /** How many more there are. */
  hidden?: number
}

function useActions(onClose: () => void): Option[] {
  const navigate = useNavigate()
  const openDialog = useUi((ui) => ui.openDialog)
  const icon = (Icon: LucideIcon) => <Icon size={17} aria-hidden className="shrink-0 text-muted" />
  return [
    ...PAGES.map(({ to, label, Icon }, index) => ({
      id: to,
      icon: icon(Icon),
      label,
      shortcut: String(index + 1),
      run() {
        onClose()
        navigate(to)
      },
    })),
    { id: 'task', icon: icon(SquareCheck), label: 'Việc mới', shortcut: 'N', run: () => openDialog({ type: 'task' }) },
    { id: 'project', icon: icon(FolderPlus), label: 'Dự án mới', run: () => openDialog({ type: 'project' }) },
    { id: 'area', icon: icon(Shapes), label: 'Lĩnh vực mới', run: () => openDialog({ type: 'area' }) },
    {
      id: 'settings',
      icon: icon(Settings),
      label: 'Cài đặt',
      detail: 'Giao diện, sao lưu, phím tắt',
      run: () => openDialog({ type: 'settings' }),
    },
  ]
}

function useResults(query: string, onClose: () => void): Group[] {
  const areas = useData((state) => state.areas)
  const projects = useData((state) => state.projects)
  const tasks = useData((state) => state.tasks)
  const navigate = useNavigate()
  const { openTask } = useTaskPanel()
  const search = useMemo(() => createSearch({ areas, projects, tasks }), [areas, projects, tasks])
  const found = useMemo(() => search(query), [search, query])
  const words = wordsOf(query)
  const actions = useActions(onClose).filter(({ label, detail = '' }) =>
    hasWords(fold(`${label} ${detail}`), words),
  )

  const areaOf = (projectId: string | null) => {
    const areaId = projects.find((project) => project.id === projectId)?.areaId
    return areas.find((area) => area.id === areaId)
  }
  const placeIcon = (projectId: string | null) => {
    const area = areaOf(projectId)
    if (area) return <AreaIcon area={area} size={17} />
    return <Inbox size={17} aria-hidden className="shrink-0 text-muted" />
  }

  return [
    {
      title: 'Việc',
      hidden: found.tasks.length - MAX_TASKS,
      options: found.tasks.slice(0, MAX_TASKS).map((task) => ({
        id: task.id,
        icon: placeIcon(task.projectId),
        label: task.title,
        detail: projects.find((project) => project.id === task.projectId)?.name ?? 'Inbox',
        finished: task.status === 'done',
        run() {
          onClose()
          openTask(task.id)
        },
      })),
    },
    {
      title: 'Dự án',
      options: found.projects.map((project) => ({
        id: project.id,
        icon: placeIcon(project.id),
        label: project.name,
        detail: [areaOf(project.id)?.name, project.status !== 'active' && PROJECT_STATUS[project.status]]
          .filter(Boolean)
          .join(' · '),
        run() {
          onClose()
          navigate(`/du-an/${project.id}`)
        },
      })),
    },
    { title: 'Đi tới và thao tác', options: actions },
  ].filter((group) => group.options.length > 0)
}

/** Finds tasks and projects, and starts actions, without leaving the keyboard. */
export function SearchDialog({ onClose }: { onClose(): void }) {
  const ref = useShowModal()
  const listId = useId()
  const list = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const groups = useResults(query, onClose)
  const options = groups.flatMap((group) => group.options)
  const activeOption = options[Math.min(active, options.length - 1)]
  const optionId = (option: Option) => `${listId}-${option.id}`

  useEffect(() => {
    list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  }, [activeOption?.id])

  function onKeyDown(event: KeyboardEvent) {
    // While an input method is composing a letter, these keys belong to it.
    if (event.nativeEvent.isComposing) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step && options.length > 0) {
      event.preventDefault()
      setActive((Math.min(active, options.length - 1) + step + options.length) % options.length)
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      activeOption?.run()
    }
  }

  return (
    <dialog
      ref={ref}
      aria-label="Tìm kiếm"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="h-dvh max-h-none w-full max-w-none bg-surface text-ink backdrop:bg-backdrop md:mx-auto md:mt-[12vh] md:h-fit md:max-w-xl md:rounded-2xl md:border md:border-line"
    >
      <div className="flex h-full flex-col md:max-h-[70vh]">
        <div className="flex items-center gap-2 border-b border-line p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pl-4">
          <Search size={18} aria-hidden className="shrink-0 text-muted" />
          <input
            data-autofocus
            role="combobox"
            aria-expanded={options.length > 0}
            aria-controls={listId}
            aria-activedescendant={activeOption && optionId(activeOption)}
            aria-label="Tìm việc, dự án hoặc thao tác"
            placeholder="Tìm việc, dự án hoặc thao tác"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-h-11 min-w-0 flex-1 text-base outline-none placeholder:text-muted"
          />
          <Button variant="ghost" onClick={onClose} className="text-muted">
            Đóng
          </Button>
        </div>
        <div
          ref={list}
          id={listId}
          role="listbox"
          aria-label="Kết quả"
          className="min-h-0 flex-1 overflow-y-auto p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] empty:hidden"
        >
          {groups.map(({ title, options: entries, hidden = 0 }) => (
            <div key={title} role="group" aria-label={title} className="mb-2 last:mb-0">
              <p aria-hidden className="px-3 pt-2 pb-1 text-xs text-muted">
                {title}
              </p>
              {entries.map((option) => (
                <div
                  key={option.id}
                  id={optionId(option)}
                  role="option"
                  aria-selected={option === activeOption}
                  onClick={option.run}
                  onMouseMove={() => option !== activeOption && setActive(options.indexOf(option))}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 text-sm aria-selected:bg-tint md:min-h-10"
                >
                  {option.icon}
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${option.finished ? 'text-muted line-through' : ''}`}>
                      {option.label}
                    </span>
                    {option.detail && (
                      <span className="block truncate text-xs text-muted">{option.detail}</span>
                    )}
                  </span>
                  {option.finished && (
                    <CircleCheck size={15} aria-label="Đã xong" className="shrink-0 text-muted" />
                  )}
                  {option.shortcut && (
                    <kbd className="hidden rounded border border-line px-1.5 font-sans text-xs text-muted pointer-fine:block">
                      {option.shortcut}
                    </kbd>
                  )}
                </div>
              ))}
              {hidden > 0 && (
                <p className="px-3 py-2 text-xs text-muted">
                  Còn {hidden} việc nữa. Gõ thêm từ để thu hẹp.
                </p>
              )}
            </div>
          ))}
        </div>
        <p role="status" className={options.length === 0 ? 'px-5 py-6 text-sm text-muted' : 'sr-only'}>
          {options.length === 0 ? `Không tìm thấy “${query.trim()}”.` : `${options.length} kết quả`}
        </p>
      </div>
    </dialog>
  )
}
