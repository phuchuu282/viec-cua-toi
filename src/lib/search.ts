import type { Area, Project, Task } from '../types'

/** Lower case and without accents, so that "dat ve" finds "Đặt vé". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd')
}

export const wordsOf = (query: string) => fold(query).split(/\s+/).filter(Boolean)

/** Every word has to be there, in any order. Both sides must be folded. */
export const hasWords = (text: string, words: string[]) => words.every((word) => text.includes(word))

interface Entry<T> {
  item: T
  title: string
  /** Everything else worth finding it by. */
  rest: string
  finished: boolean
}

/** Best matches first: in the title before elsewhere, open before finished, then latest edits. */
function find<T extends { updatedAt: string }>(entries: Entry<T>[], words: string[]): T[] {
  const phrase = words.join(' ')
  const rank = ({ title, finished }: Entry<T>) =>
    (hasWords(title, words) ? 0 : 4) + (finished ? 2 : 0) + (title.includes(phrase) ? 0 : 1)
  return entries
    .filter(({ title, rest }) => hasWords(`${title}\n${rest}`, words))
    .map((entry) => ({ item: entry.item, rank: rank(entry) }))
    .sort((a, b) => a.rank - b.rank || b.item.updatedAt.localeCompare(a.item.updatedAt))
    .map(({ item }) => item)
}

interface Searchable {
  areas: Area[]
  projects: Project[]
  tasks: Task[]
}

/** Prepares the texts once, so that searching stays fast while typing. */
export function createSearch({ areas, projects, tasks }: Searchable) {
  const areaNames = new Map(areas.map((area) => [area.id, area.name]))
  const places = new Map(
    projects.map((project) => [project.id, `${project.name}\n${areaNames.get(project.areaId) ?? ''}`]),
  )
  const projectEntries = projects.map((project) => ({
    item: project,
    title: fold(project.name),
    rest: fold(`${project.description}\n${areaNames.get(project.areaId) ?? ''}`),
    finished: project.status === 'done',
  }))
  const taskEntries = tasks.map((task) => ({
    item: task,
    title: fold(task.title),
    rest: fold(
      [
        task.description,
        ...task.labels,
        ...task.checklist.map((item) => item.text),
        task.projectId ? places.get(task.projectId) : 'Inbox',
      ].join('\n'),
    ),
    finished: task.status === 'done',
  }))

  return (query: string): { projects: Project[]; tasks: Task[] } => {
    const words = wordsOf(query)
    if (words.length === 0) return { projects: [], tasks: [] }
    return { projects: find(projectEntries, words), tasks: find(taskEntries, words) }
  }
}
