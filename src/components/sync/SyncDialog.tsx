import { ExternalLink } from 'lucide-react'
import { type ReactNode, type SubmitEvent, useState } from 'react'
import { StorageError, sync } from '../../storage'
import { parseRepo } from '../../storage/github'
import { useSync } from '../../store/data'
import { Button } from '../ui/Button'
import { Field, inputClass } from '../ui/Field'
import { Modal, ModalActions } from '../ui/Modal'

const DATA_REPO = 'viec-cua-toi-data'
const NEW_REPO = `https://github.com/new?name=${DATA_REPO}&visibility=private`
const NEW_TOKEN =
  'https://github.com/settings/personal-access-tokens/new?name=Viec+cua+toi&expires_in=365&contents=write'

/** On GitHub Pages the address tells who the owner is: <owner>.github.io */
function suggestedRepo(): string {
  const owner = /^([\w-]+)\.github\.io$/.exec(window.location.hostname)?.[1]
  return owner ? `${owner}/${DATA_REPO}` : ''
}

function OutsideLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
    >
      {children}
      <ExternalLink size={13} aria-hidden />
    </a>
  )
}

function ConnectForm({ onClose }: { onClose(): void }) {
  const [repoInput, setRepoInput] = useState(suggestedRepo)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    const repo = parseRepo(repoInput)
    if (!repo) {
      setError('Kho dữ liệu cần có dạng ten-cua-ban/ten-kho, hoặc dán link của kho.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await sync.connect({ repo, token: token.trim() })
    } catch (problem) {
      setError(
        problem instanceof StorageError ? problem.message : 'Có lỗi không rõ khi kết nối.',
      )
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="text-sm">
        Công việc được lưu vào một kho riêng tư trên GitHub của bạn, để máy tính và điện thoại dùng
        chung.
      </p>
      <ol className="list-decimal space-y-3 pl-5 text-sm">
        <li>
          <OutsideLink href={NEW_REPO}>Tạo kho dữ liệu</OutsideLink>, chọn <b>Private</b>. Chỉ làm
          một lần, máy thứ hai bỏ qua bước này.
        </li>
        <li>
          <OutsideLink href={NEW_TOKEN}>Tạo mã truy cập</OutsideLink>. Ở mục Repository access chọn{' '}
          <b>Only select repositories</b> rồi chọn đúng kho dữ liệu. Ở mục Permissions, Contents là{' '}
          <b>Read and write</b>.
        </li>
        <li>Chép mã vừa tạo và dán vào đây. Mã chỉ được lưu trên máy này.</li>
      </ol>
      <Field label="Kho dữ liệu">
        <input
          required
          value={repoInput}
          onChange={(event) => setRepoInput(event.target.value)}
          placeholder={`ten-cua-ban/${DATA_REPO}`}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={inputClass}
        />
      </Field>
      <Field label="Mã truy cập">
        <input
          required
          type="password"
          autoComplete="off"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="github_pat_…"
          className={inputClass}
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <ModalActions>
        <Button onClick={onClose}>Để sau</Button>
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Đang kết nối…' : 'Kết nối'}
        </Button>
      </ModalActions>
    </form>
  )
}

function Connected({ repo, onClose }: { repo: string; onClose(): void }) {
  const phase = useSync((state) => state.phase)
  const message = useSync((state) => state.message)
  const lastSyncedAt = useSync((state) => state.lastSyncedAt)
  const [confirming, setConfirming] = useState(false)

  if (confirming) {
    return (
      <>
        <p className="text-sm">
          Máy này sẽ quên mã truy cập và ngừng đồng bộ. Công việc vẫn còn trên máy và trên GitHub.
          Muốn kết nối lại, bạn cần dán mã truy cập lần nữa.
        </p>
        <ModalActions>
          <Button onClick={() => setConfirming(false)}>Quay lại</Button>
          <Button
            variant="danger"
            onClick={() => {
              sync.disconnect()
              onClose()
            }}
          >
            Ngắt kết nối
          </Button>
        </ModalActions>
      </>
    )
  }

  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted">Kho dữ liệu</dt>
        <dd className="min-w-0 break-words">
          <OutsideLink href={`https://github.com/${repo}`}>{repo}</OutsideLink>
        </dd>
        <dt className="text-muted">Lần cuối</dt>
        <dd>
          {lastSyncedAt
            ? new Date(lastSyncedAt).toLocaleString('vi-VN', { timeStyle: 'short', dateStyle: 'short' })
            : 'Chưa đồng bộ từ lúc mở app'}
        </dd>
      </dl>
      {message && (
        <p role="alert" className={`mt-4 text-sm ${phase === 'stopped' ? 'text-danger' : ''}`}>
          {message}
          {phase === 'stopped' && ' Các thay đổi vẫn được lưu trên máy này.'}
        </p>
      )}
      <ModalActions>
        <Button variant="ghost" onClick={() => setConfirming(true)}>
          Ngắt kết nối
        </Button>
        <Button
          data-autofocus
          variant="primary"
          disabled={phase === 'syncing'}
          onClick={() => sync.syncNow()}
        >
          {phase === 'syncing' ? 'Đang đồng bộ…' : 'Đồng bộ ngay'}
        </Button>
      </ModalActions>
    </>
  )
}

export function SyncDialog({ onClose }: { onClose(): void }) {
  const repo = useSync((state) => state.repo)
  return (
    <Modal title="Đồng bộ qua GitHub" onClose={onClose}>
      {repo ? <Connected repo={repo} onClose={onClose} /> : <ConnectForm onClose={onClose} />}
    </Modal>
  )
}
