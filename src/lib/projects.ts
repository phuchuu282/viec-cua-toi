import type { Project, ProjectStatus } from '../types'

export const PROJECT_STATUS: Record<ProjectStatus, string> = {
  active: 'Đang làm',
  paused: 'Tạm dừng',
  done: 'Xong',
}

const RANK: Record<ProjectStatus, number> = { active: 0, paused: 1, done: 2 }

/** The projects of one area: active first, finished last. */
export function projectsOf(areaId: string, projects: Project[]): Project[] {
  return projects
    .filter((project) => project.areaId === areaId)
    .sort((a, b) => RANK[a.status] - RANK[b.status] || a.order - b.order)
}
