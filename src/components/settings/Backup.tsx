import { Download, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { StorageError } from '../../storage'
import { type BackupDifference, createBackup, readBackup, type RestoreMode } from '../../store/backup'
import { dataStore, useData } from '../../store/data'
import { useToday } from '../../store/today'
import type { AppData } from '../../types'
import { Button } from '../ui/Button'
import { ModalActions } from '../ui/Modal'
import { saveFile } from './saveFile'

export interface ChosenBackup {
  name: string
  data: AppData
  differences: Record<RestoreMode, BackupDifference>
}

/** Save everything to a file, or pick such a file to bring it back. */
export function BackupButtons({ onChoose }: { onChoose(backup: ChosenBackup): void }) {
  const today = useToday()
  const compareBackup = useData((state) => state.compareBackup)
  const picker = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // So that picking the same file again counts as a change.
    event.target.value = ''
    if (!file) return
    setError(null)
    try {
      const data = readBackup(await file.text())
      const differences = await compareBackup(data)
      if (differences) onChoose({ name: file.name, data, differences })
    } catch (problem) {
      setError(problem instanceof StorageError ? problem.message : 'Không đọc được file này.')
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            const { name, text } = createBackup(dataStore.getState(), today)
            void saveFile(name, text)
          }}
        >
          <Download size={16} />
          Tải bản sao lưu
        </Button>
        <Button onClick={() => picker.current?.click()}>
          <Upload size={16} />
          Nhập từ file
        </Button>
        <input
          ref={picker}
          type="file"
          accept=".json,application/json"
          aria-label="File sao lưu"
          onChange={choose}
          className="hidden"
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </>
  )
}

function describe({ added, changed, removed }: BackupDifference): string {
  const parts = [
    added > 0 && `thêm ${added} mục`,
    changed > 0 && `sửa ${changed} mục`,
    removed > 0 && `xóa ${removed} mục`,
  ].filter((part) => part !== false)
  return parts.join(', ')
}

/** Asks how to bring a chosen file back, does it, and offers the way back. */
export function Restore({ backup, onDone }: { backup: ChosenBackup; onDone(): void }) {
  const restoreBackup = useData((state) => state.restoreBackup)
  const [before, setBefore] = useState<AppData | null>(null)
  const { data, differences } = backup
  const add = describe(differences.add)
  const replace = describe(differences.replace)

  async function restore(mode: RestoreMode) {
    const { areas, projects, tasks } = dataStore.getState()
    if (await restoreBackup(data, mode)) setBefore({ areas, projects, tasks })
  }

  if (before) {
    return (
      <>
        <p role="status" className="text-sm">
          Đã nhập xong dữ liệu từ file. Nếu không đúng ý, bạn có thể hoàn tác ngay bây giờ.
        </p>
        <ModalActions>
          <Button
            onClick={async () => {
              if (await restoreBackup(before, 'replace')) onDone()
            }}
          >
            Hoàn tác
          </Button>
          <Button autoFocus variant="primary" onClick={onDone}>
            Xong
          </Button>
        </ModalActions>
      </>
    )
  }

  return (
    <>
      <p className="text-sm break-words">
        <b>{backup.name}</b> có {data.areas.length} lĩnh vực, {data.projects.length} dự án và{' '}
        {data.tasks.length} việc.
      </p>
      {replace ? (
        <div className="mt-5 space-y-5 text-sm">
          <div>
            <Button variant="primary" disabled={!add} onClick={() => restore('add')}>
              Chỉ thêm những gì đang thiếu
            </Button>
            <p className="mt-2 text-muted">
              {add
                ? `Sẽ ${add}. Mọi thứ đang có được giữ nguyên.`
                : 'Không thiếu mục nào so với file.'}
            </p>
          </div>
          <div>
            <Button variant="danger" onClick={() => restore('replace')}>
              Thay toàn bộ bằng file này
            </Button>
            <p className="mt-2 text-muted">
              Sẽ {replace}, trên máy này và các máy đang đồng bộ. Mọi thứ trở về đúng như trong file.
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">Dữ liệu đang có đã giống hệt file này.</p>
      )}
      <ModalActions>
        <Button data-autofocus onClick={onDone}>
          Quay lại
        </Button>
      </ModalActions>
    </>
  )
}
