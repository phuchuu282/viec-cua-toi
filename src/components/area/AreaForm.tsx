import { type SubmitEvent, useState } from 'react'
import { AREA_COLORS, AREA_ICONS, areaColor } from '../../lib/areaLook'
import { useData } from '../../store/data'
import type { AreaInput } from '../../store/createDataStore'
import type { Area, AreaColor } from '../../types'
import { Button } from '../ui/Button'
import { Field, FieldGroup, inputClass } from '../ui/Field'
import { Modal, ModalActions } from '../ui/Modal'

const COLORS = Object.keys(AREA_COLORS) as AreaColor[]

export function AreaForm({ area, onClose }: { area?: Area; onClose(): void }) {
  const areas = useData((state) => state.areas)
  const addArea = useData((state) => state.addArea)
  const updateArea = useData((state) => state.updateArea)
  const [input, setInput] = useState<AreaInput>(() =>
    area
      ? { name: area.name, color: area.color, icon: area.icon }
      : {
          name: '',
          // Start from a colour that is not taken yet.
          color: COLORS.find((color) => areas.every((a) => a.color !== color)) ?? 'blue',
          icon: 'briefcase',
        },
  )
  const name = input.name.trim()

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    if (!name) return
    const saved = area
      ? await updateArea(area.id, { ...input, name })
      : await addArea({ ...input, name })
    if (saved) onClose()
  }

  return (
    <Modal title={area ? 'Sửa lĩnh vực' : 'Lĩnh vực mới'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <Field label="Tên">
          <input
            data-autofocus
            required
            value={input.name}
            onChange={(event) => setInput({ ...input, name: event.target.value })}
            placeholder="Ví dụ: Công việc, Gia đình, Sức khỏe"
            className={inputClass}
          />
        </Field>

        <FieldGroup label="Màu">
          <div className="flex flex-wrap md:gap-1">
            {COLORS.map((color) => (
              <label
                key={color}
                title={AREA_COLORS[color]}
                className="grid size-9 place-items-center rounded-full border-2 border-transparent has-checked:border-ink"
              >
                <input
                  type="radio"
                  name="color"
                  aria-label={AREA_COLORS[color]}
                  checked={input.color === color}
                  onChange={() => setInput({ ...input, color })}
                  className="sr-only"
                />
                <span className="size-6 rounded-full" style={{ background: areaColor(color) }} />
              </label>
            ))}
          </div>
        </FieldGroup>

        <FieldGroup label="Biểu tượng">
          <div className="grid grid-cols-7 gap-1 md:grid-cols-10">
            {Object.entries(AREA_ICONS).map(([icon, { label, Icon }]) => (
              <label
                key={icon}
                title={label}
                className="grid aspect-square place-items-center rounded-lg border-2 border-transparent text-muted hover:bg-hover has-checked:border-ink"
                style={input.icon === icon ? { color: areaColor(input.color) } : undefined}
              >
                <input
                  type="radio"
                  name="icon"
                  aria-label={label}
                  checked={input.icon === icon}
                  onChange={() => setInput({ ...input, icon })}
                  className="sr-only"
                />
                <Icon size={18} aria-hidden />
              </label>
            ))}
          </div>
        </FieldGroup>

        <ModalActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary" disabled={!name}>
            {area ? 'Lưu' : 'Tạo lĩnh vực'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}
