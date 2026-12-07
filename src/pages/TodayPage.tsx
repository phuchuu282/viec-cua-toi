import { CalendarCheck, type LucideIcon, Plus, Star, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { AddTask } from '../components/task/AddTask'
import { FinishedTasks, TaskList } from '../components/task/TaskList'
import { Overview } from '../components/today/Overview'
import { Button } from '../components/ui/Button'
import { agendaOf } from '../lib/agenda'
import { formatDate, greetingAt, weekdayOf } from '../lib/dates'
import { useData } from '../store/data'
import { useSettings } from '../store/settings'
import { useHour, useToday } from '../store/today'
import { useUi } from '../store/ui'

interface SectionProps {
  title: string
  Icon: LucideIcon
  iconClass: string
  count: number
  children: ReactNode
}

function Section({ title, Icon, iconClass, count, children }: SectionProps) {
  return (
    <section>
      <h2 className="mb-2.5 flex items-center gap-2 font-semibold">
        <Icon size={18} aria-hidden className={iconClass} />
        {title}
        {count > 0 && <span className="text-sm font-normal text-muted">{count}</span>}
      </h2>
      {children}
    </section>
  )
}

export function TodayPage() {
  const tasks = useData((state) => state.tasks)
  const projects = useData((state) => state.projects)
  const name = useSettings((settings) => settings.name.trim())
  const openDialog = useUi((ui) => ui.openDialog)
  const today = useToday()
  const greeting = greetingAt(useHour())
  const agenda = agendaOf(tasks, projects, today)
  const { overdue, dueToday, important, finishedToday } = agenda

  return (
    <div className="mx-auto max-w-3xl">
      <title>Hôm nay · Việc của tôi</title>
      <p className="text-sm text-muted">
        {weekdayOf(today)}, {formatDate(today)}
      </p>
      <div className="mt-1 mb-5 flex items-center justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-semibold tracking-tight break-words md:text-3xl">
          {name ? `${greeting}, ${name}` : greeting}
        </h1>
        {/* On phones the same button is in the header. */}
        <div className="hidden md:block">
          <Button variant="primary" onClick={() => openDialog({ type: 'task' })}>
            <Plus size={16} />
            Việc mới
          </Button>
        </div>
      </div>
      <div className="space-y-8">
        <Overview agenda={agenda} />
        {overdue.length > 0 && (
          <Section title="Quá hạn" Icon={TriangleAlert} iconClass="text-danger" count={overdue.length}>
            <TaskList tasks={overdue} showPlace />
          </Section>
        )}
        <Section
          title="Đến hạn hôm nay"
          Icon={CalendarCheck}
          iconClass="text-accent-ink"
          count={dueToday.length}
        >
          {dueToday.length > 0 ? (
            <TaskList tasks={dueToday} omit="dueDate" showPlace />
          ) : (
            <p className="text-sm text-muted">Không có việc nào đến hạn hôm nay.</p>
          )}
          <div className="mt-1">
            <AddTask defaults={{ dueDate: today }} place="hôm nay" />
          </div>
        </Section>
        {important.length > 0 && (
          <Section title="Ưu tiên cao" Icon={Star} iconClass="text-warning" count={important.length}>
            <TaskList tasks={important} omit="priority" showPlace />
          </Section>
        )}
        <FinishedTasks title="Đã xong hôm nay" tasks={finishedToday} showPlace />
      </div>
    </div>
  )
}
