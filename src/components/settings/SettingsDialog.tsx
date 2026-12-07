import { type ReactNode, useState } from 'react'
import { type Theme, useSettings } from '../../store/settings'
import { PAGES } from '../layout/pages'
import { SEARCH_KEYS } from '../layout/useShortcuts'
import { Field, inputClass } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { Segmented } from '../ui/Segmented'
import { BackupButtons, type ChosenBackup, Restore } from './Backup'

const THEMES: Record<Theme, string> = { light: 'Sáng', dark: 'Tối', system: 'Theo máy' }

const SHORTCUTS: [string, string][] = [
  [SEARCH_KEYS, 'Tìm kiếm'],
  ['N', 'Việc mới'],
  ...PAGES.map(({ label }, index): [string, string] => [String(index + 1), label]),
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1.5 text-sm font-medium">{title}</h3>
      {children}
    </section>
  )
}

export function SettingsDialog({ onClose }: { onClose(): void }) {
  const { name, setName, theme, setTheme } = useSettings()
  const [backup, setBackup] = useState<ChosenBackup | null>(null)

  if (backup) {
    return (
      <Modal key="restore" title="Nhập dữ liệu từ file" onClose={onClose}>
        <Restore backup={backup} onDone={() => setBackup(null)} />
      </Modal>
    )
  }

  return (
    <Modal key="settings" title="Cài đặt" onClose={onClose}>
      <div className="space-y-6">
        <Field label="Tên của bạn">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={30}
            autoComplete="off"
            placeholder="Hiện trong lời chào ở trang Hôm nay"
            className={inputClass}
          />
        </Field>
        <Segmented label="Giao diện" options={THEMES} value={theme} onChange={setTheme} />
        <Section title="Sao lưu">
          <p className="mb-3 text-sm text-muted">
            Tải toàn bộ lĩnh vực, dự án và việc về một file, hoặc lấy lại từ file đã tải.
          </p>
          <BackupButtons onChoose={setBackup} />
        </Section>
        <div className="hidden pointer-fine:block">
          <Section title="Phím tắt">
            <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1.5 text-sm">
              {SHORTCUTS.map(([keys, action]) => (
                <div key={keys} className="contents">
                  <dt>
                    <kbd className="rounded border border-line bg-hover px-1.5 py-0.5 font-sans text-xs">
                      {keys}
                    </kbd>
                  </dt>
                  <dd className="text-muted">{action}</dd>
                </div>
              ))}
            </dl>
          </Section>
        </div>
      </div>
    </Modal>
  )
}
