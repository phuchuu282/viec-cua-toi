import { useCallback, useEffect, useRef, useState } from 'react'

const DELAY = 600

/**
 * A text field that saves by itself: shortly after typing stops, and at once when the
 * field loses focus, the panel closes, or the app goes to the background.
 */
export function useAutosave(value: string, save: (text: string) => void) {
  // While typing, show what was typed, not what comes back from the store.
  const [typed, setTyped] = useState<string | null>(null)
  const unsaved = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestSave = useRef(save)
  useEffect(() => {
    latestSave.current = save
  })

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    if (unsaved.current === null) return
    const text = unsaved.current
    unsaved.current = null
    latestSave.current(text)
  }, [])

  useEffect(() => {
    document.addEventListener('visibilitychange', flush)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      flush()
    }
  }, [flush])

  return {
    value: typed ?? value,
    onChange(event: { target: { value: string } }) {
      setTyped(event.target.value)
      unsaved.current = event.target.value
      clearTimeout(timer.current)
      timer.current = setTimeout(flush, DELAY)
    },
    onBlur() {
      flush()
      setTyped(null)
    },
  }
}
