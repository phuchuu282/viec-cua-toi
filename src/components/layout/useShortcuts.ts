import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useUi } from '../../store/ui'
import { PAGES } from './pages'

export const SEARCH_KEYS = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

const TEXT_FIELD = 'input:not([type=checkbox], [type=radio]), textarea, select, [contenteditable]'

/** Ctrl+K searches, N adds a task, 1–3 switch pages. */
export function useShortcuts() {
  const navigate = useNavigate()
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase()
      const { dialog, openDialog } = useUi.getState()

      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && key === 'k') {
        // Otherwise the browser takes it for its address bar.
        event.preventDefault()
        // An open form may hold unsaved text. The task panel saves by itself.
        if (!dialog) openDialog({ type: 'search' })
        return
      }

      if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.repeat) return
      if (event.target instanceof Element && event.target.matches(TEXT_FIELD)) return
      if (document.querySelector('dialog[open], :popover-open')) return

      const page = /^[1-9]$/.test(key) ? PAGES[Number(key) - 1] : undefined
      if (key === 'n') openDialog({ type: 'task' })
      else if (page) navigate(page.to)
      else return
      // Otherwise the letter ends up in the field that just got the focus.
      event.preventDefault()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [navigate])
}
