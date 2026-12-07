import { useEffect, useRef } from 'react'

/** Opens a <dialog> as a modal for as long as it is mounted. */
export function useShowModal() {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [])
  return ref
}
