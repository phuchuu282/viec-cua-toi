import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

/**
 * Which task is open lives in the address (?viec=…), so that the back button of a
 * phone closes the panel instead of leaving the page.
 */
export function useTaskPanel() {
  const [params] = useSearchParams()
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const openedHere = state?.taskPanel === true

  return {
    taskId: params.get('viec'),
    openTask: useCallback(
      (id: string) => navigate(`${pathname}?viec=${id}`, { state: { taskPanel: true } }),
      [navigate, pathname],
    ),
    closeTask: useCallback(() => {
      if (openedHere) navigate(-1)
      else navigate(pathname, { replace: true })
    }, [navigate, openedHere, pathname]),
  }
}
