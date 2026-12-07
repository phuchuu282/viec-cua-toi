import type { ReactNode } from 'react'
import { AddTask } from '../components/task/AddTask'
import { FinishedTasks, TaskList } from '../components/task/TaskList'
import { agendaOf } from '../lib/agenda'
import { formatDate, weekdayOf } from '../lib/dates'
import { useData } from '../store/data'
import { useToday } from '../store/today'

function Section({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 flex items-baseline gap-2 font-semibold">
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
  const today = useToday()
  const { overdue, dueToday, important, finishedToday } = agendaOf(tasks, projects, today)

  return (
    <div className="mx-auto max-w-3xl">
      <title>Hôm nay · Việc của tôi</title>
      <h1 className="text-2xl font-semibold">Hôm nay</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        {weekdayOf(today)}, {formatDate(today)}
      </p>
      <div className="space-y-8">
        {overdue.length > 0 && (
          <Section title="Quá hạn" count={overdue.length}>
            <TaskList tasks={overdue} showPlace />
          </Section>
        )}
        <Section title="Đến hạn hôm nay" count={dueToday.length}>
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
          <Section title="Ưu tiên cao" count={important.length}>
            <TaskList tasks={important} omit="priority" showPlace />
          </Section>
        )}
        <FinishedTasks title="Đã xong hôm nay" tasks={finishedToday} showPlace />
      </div>
    </div>
  )
}
