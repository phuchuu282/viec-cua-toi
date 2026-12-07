import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from './components/layout/AppShell'
import { Button } from './components/ui/Button'
import { ProjectPage } from './pages/ProjectPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { useData } from './store/data'

export function App() {
  const status = useData((state) => state.status)
  const error = useData((state) => state.error)
  const load = useData((state) => state.load)

  if (status === 'loading') return null
  if (status === 'failed') {
    return (
      <div className="mx-auto max-w-md p-6 pt-24">
        <h1 className="mb-2 text-xl font-semibold">Không mở được dữ liệu</h1>
        <p className="mb-4 text-muted">
          {error} Dữ liệu cũ vẫn còn nguyên trong trình duyệt, app không ghi đè lên.
        </p>
        <Button onClick={load}>Thử lại</Button>
      </div>
    )
  }

  // Hash addresses (#/du-an/…) work on GitHub Pages without any server setup.
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<ProjectsPage />} />
          <Route path="du-an/:projectId" element={<ProjectPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
