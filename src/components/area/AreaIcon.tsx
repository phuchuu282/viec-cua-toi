import { AREA_ICONS, areaColor } from '../../lib/areaLook'
import type { Area } from '../../types'

export function AreaIcon({ area, size = 18 }: { area: Area; size?: number }) {
  const { Icon } = AREA_ICONS[area.icon] ?? AREA_ICONS.star
  return <Icon size={size} aria-hidden className="shrink-0" style={{ color: areaColor(area.color) }} />
}
