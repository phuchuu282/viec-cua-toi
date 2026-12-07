import {
  type Announcements, closestCenter, closestCorners, type CollisionDetection, DndContext,
  type DragEndEvent, type DragOverEvent, DragOverlay, KeyboardSensor, MouseSensor, pointerWithin,
  TouchSensor, useDroppable, useSensor, useSensors,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMemo, useState } from 'react'
import { columnOf, TASK_STATUS, TASK_STATUSES } from '../../lib/tasks'
import { useData } from '../../store/data'
import type { Task, TaskStatus } from '../../types'
import { AddTask } from './AddTask'
import { TaskCard } from './TaskCard'
import { useTaskPanel } from './useTaskPanel'

/** Task ids per column, top to bottom. */
type Columns = Record<TaskStatus, string[]>

/** `id` is a task, or a column itself when that column is empty. */
function columnWith(columns: Columns, id: string): TaskStatus | undefined {
  return TASK_STATUSES.find((status) => status === id || columns[status].includes(id))
}

function SortableTask({ task, onOpen }: { task: Task; onOpen(id: string): void }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task.id,
  })
  return (
    <li>
      <TaskCard
        ref={setNodeRef}
        task={task}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        {...attributes}
        {...listeners}
        onClick={() => onOpen(task.id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !isDragging) onOpen(task.id)
          else listeners?.onKeyDown?.(event)
        }}
        className={`cursor-pointer touch-manipulation select-none [-webkit-touch-callout:none] hover:border-line-strong ${isDragging ? 'opacity-40' : ''}`}
      />
    </li>
  )
}

interface ColumnProps {
  projectId: string
  status: TaskStatus
  tasks: Task[]
  onOpen(id: string): void
}

function Column({ projectId, status, tasks, onOpen }: ColumnProps) {
  const { setNodeRef } = useDroppable({ id: status })
  const name = TASK_STATUS[status]
  return (
    <section
      ref={setNodeRef}
      aria-label={name}
      className="flex w-[82vw] max-w-80 shrink-0 snap-center flex-col rounded-xl bg-hover/60 p-2 md:w-auto md:max-w-none md:min-w-54 md:flex-1 md:shrink"
    >
      <h2 className="flex items-baseline gap-2 px-2 pt-1 pb-2 text-sm font-medium">
        {name}
        <span className="font-normal text-muted">{tasks.length}</span>
      </h2>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <ul className="mb-1 space-y-2">
          {tasks.map((task) => (
            <SortableTask key={task.id} task={task} onOpen={onOpen} />
          ))}
        </ul>
      </SortableContext>
      <AddTask projectId={projectId} status={status} columnName={name} />
    </section>
  )
}

export function Board({ projectId }: { projectId: string }) {
  const allTasks = useData((state) => state.tasks)
  const moveTask = useData((state) => state.moveTask)
  const { openTask } = useTaskPanel()
  /** While dragging: the columns as they would be after dropping here. */
  const [drag, setDrag] = useState<{ id: string; columns: Columns } | null>(null)

  const tasksById = useMemo(() => new Map(allTasks.map((task) => [task.id, task])), [allTasks])
  const savedColumns = useMemo(
    () =>
      Object.fromEntries(
        TASK_STATUSES.map((status) => [
          status,
          columnOf(allTasks, projectId, status).map((task) => task.id),
        ]),
      ) as Columns,
    [allTasks, projectId],
  )
  const columns = drag?.columns ?? savedColumns

  const sensors = useSensors(
    // A small distance, so that a click still opens the task.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Touch and hold, so that a swipe still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ['Space'], cancel: ['Escape'], end: ['Space'] },
    }),
  )

  /** First the column under the pointer, then the nearest card in it. */
  const findTarget: CollisionDetection = (args) => {
    const under = pointerWithin(args)
    const hit = (under.length > 0 ? under : closestCorners(args))[0]
    const status = hit && columnWith(columns, String(hit.id))
    if (!status) return []
    const cards = args.droppableContainers.filter(({ id }) => columns[status].includes(String(id)))
    return cards.length > 0 ? closestCenter({ ...args, droppableContainers: cards }) : [{ id: status }]
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!drag || !over) return
    const id = String(active.id)
    const from = columnWith(columns, id)
    const to = columnWith(columns, String(over.id))
    // Within one column the sortable list shows the new position by itself.
    if (!from || !to || from === to) return
    const overIndex = columns[to].indexOf(String(over.id))
    const rect = active.rect.current.translated
    const below = rect && rect.top + rect.height / 2 > over.rect.top + over.rect.height / 2
    const index = overIndex === -1 ? columns[to].length : overIndex + (below ? 1 : 0)
    setDrag({
      id,
      columns: {
        ...columns,
        [from]: columns[from].filter((other) => other !== id),
        [to]: columns[to].toSpliced(index, 0, id),
      },
    })
  }

  async function onDragEnd({ active, over }: DragEndEvent) {
    const id = String(active.id)
    const status = columnWith(columns, id)
    if (!drag || !over || !status) return setDrag(null)
    const from = columns[status].indexOf(id)
    const target = columns[status].indexOf(String(over.id))
    const index = target === -1 ? from : target
    if (savedColumns[status][index] !== id) {
      // Keep showing the new place until it is saved, or the card would jump back.
      setDrag({ id, columns: { ...columns, [status]: arrayMove(columns[status], from, index) } })
      await moveTask(id, status, index)
    }
    setDrag(null)
  }

  const titleOf = (id: string | number) => `“${tasksById.get(String(id))?.title ?? ''}”`
  const placeOf = (id: string | number) => {
    const status = columnWith(columns, String(id))
    return status ? `cột ${TASK_STATUS[status]}` : 'bảng'
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Đã nhấc việc ${titleOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `Việc ${titleOf(active.id)} đang ở ${placeOf(over.id)}.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `Đã đặt việc ${titleOf(active.id)} vào ${placeOf(over.id)}.` : 'Đã hủy di chuyển.',
    onDragCancel: ({ active }) => `Đã hủy. Việc ${titleOf(active.id)} về chỗ cũ.`,
  }

  const dragged = drag && tasksById.get(drag.id)
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={findTarget}
      // The default speed rushes past the next column on a phone.
      autoScroll={{ acceleration: 3 }}
      onDragStart={({ active }) => setDrag({ id: String(active.id), columns: savedColumns })}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDrag(null)}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Nhấn Enter để mở việc. Nhấn phím cách để nhấc việc lên, dùng các phím mũi tên để di chuyển, nhấn phím cách lần nữa để đặt xuống, hoặc Escape để hủy.',
        },
      }}
    >
      {/* Snapping would fight with the scrolling that happens while dragging. */}
      <div
        className={`-mx-4 flex gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:px-0 ${drag ? '' : 'snap-x snap-mandatory md:snap-none'}`}
      >
        {TASK_STATUSES.map((status) => (
          <Column
            key={status}
            projectId={projectId}
            status={status}
            tasks={columns[status].flatMap((id) => tasksById.get(id) ?? [])}
            onOpen={openTask}
          />
        ))}
      </div>
      <DragOverlay>
        {dragged && <TaskCard task={dragged} className="cursor-grabbing shadow-lg" />}
      </DragOverlay>
    </DndContext>
  )
}
