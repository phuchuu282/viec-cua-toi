import { CalendarCheck, Inbox, LayoutGrid, type LucideIcon } from 'lucide-react'

/** The pages every device shows first, in the order of their number keys. */
export const PAGES: { to: string; label: string; Icon: LucideIcon }[] = [
  { to: '/', label: 'Hôm nay', Icon: CalendarCheck },
  { to: '/inbox', label: 'Inbox', Icon: Inbox },
  { to: '/du-an', label: 'Tất cả dự án', Icon: LayoutGrid },
]
