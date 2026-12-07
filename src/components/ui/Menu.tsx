import type { LucideIcon } from 'lucide-react'
import {
  type ComponentProps, type CSSProperties, type KeyboardEvent, type ReactElement, useId, useRef,
  useState,
} from 'react'

export interface MenuItem {
  /** Only needed when two items may have the same label. */
  id?: string
  label: string
  icon: LucideIcon
  iconColor?: string
  danger?: boolean
  onSelect(): void
}

interface MenuProps {
  items: MenuItem[]
  /** Renders the button that opens the menu; spread the given props onto it. */
  trigger(props: ComponentProps<'button'>): ReactElement
}

/** Uses a native popover, so the list is never cut off by a scrolling sidebar. */
export function Menu({ items, trigger }: MenuProps) {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const [position, setPosition] = useState<CSSProperties>({})

  function place() {
    const rect = button.current!.getBoundingClientRect()
    const below = rect.bottom < window.innerHeight * 0.7
    const space = below ? window.innerHeight - rect.bottom : rect.top
    setPosition({
      right: Math.max(8, document.documentElement.clientWidth - rect.right),
      left: 'auto',
      top: below ? rect.bottom + 4 : 'auto',
      bottom: below ? 'auto' : window.innerHeight - rect.top + 4,
      maxHeight: space - 12,
    })
  }

  function moveFocus(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const options = [...panel.current!.querySelectorAll<HTMLElement>('[role=menuitem]')]
    const current = options.indexOf(document.activeElement as HTMLElement)
    options[(current + step + options.length) % options.length].focus()
  }

  return (
    <>
      {trigger({ ref: button, popoverTarget: id, 'aria-haspopup': 'menu' })}
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="menu"
        style={position}
        onBeforeToggle={(event) => event.newState === 'open' && place()}
        onToggle={(event) => {
          if (event.newState === 'open') {
            panel.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus()
          }
        }}
        onKeyDown={moveFocus}
        className="fixed max-w-[min(20rem,calc(100vw-1rem))] min-w-44 overflow-y-auto rounded-xl border border-line bg-surface p-1 text-ink shadow-lg"
      >
        {items.map(({ id: itemId, label, icon: Icon, iconColor, danger, onSelect }) => (
          <button
            key={itemId ?? label}
            type="button"
            role="menuitem"
            onClick={() => {
              panel.current?.hidePopover()
              onSelect()
            }}
            className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm hover:bg-hover md:min-h-9 ${danger ? 'text-danger' : ''}`}
          >
            <Icon size={16} aria-hidden className="shrink-0" style={{ color: iconColor }} />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>
    </>
  )
}
