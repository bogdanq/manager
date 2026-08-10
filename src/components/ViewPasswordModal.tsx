import { useEffect, useState, type FormEvent } from 'react'
import { copyText } from '../lib/clipboard'
import { decryptSecret } from '../lib/crypto'
import { checkPasswordBreach } from '../lib/hibp'
import type { PasswordEntry } from '../types'
import { ConfirmDialog } from './ConfirmDialog'
import { Button, FieldLabel, ModalShell, TextInput } from './ui'

type Props = {
  entry: PasswordEntry
  onClose: () => void
  onDelete: (id: string) => Promise<void>
  onEdit: () => void
  onCopied: (entryId: string, serviceName: string) => void
  lockSignal: number
}

export function ViewPasswordModal({
  entry,
  onClose,
  onDelete,
  onEdit,
  onCopied,
  lockSignal,
}: Props) {
  const [passphrase, setPassphrase] = useState('')
  const [secret, setSecret] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copiedField, setCopiedField] = useState<'login' | 'password' | null>(null)
  const [breach, setBreach] = useState<string | null>(null)
  const [checkingBreach, setCheckingBreach] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setSecret(null)
    setPassphrase('')
    setRevealed(false)
    setBreach(null)
    setError(null)
    setCopiedField(null)
    setConfirmDelete(false)
  }, [lockSignal, entry.id])

  async function handleUnlock(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    // Дать UI отрисовать «Проверяем…» до тяжёлого PBKDF2
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
    try {
      const value = await decryptSecret(
        {
          ciphertext: entry.ciphertext,
          salt: entry.salt,
          iv: entry.iv,
        },
        passphrase,
      )
      setSecret(value)
      setRevealed(true)
    } catch (err) {
      setSecret(null)
      setError(err instanceof Error ? err.message : 'Неверная ключевая фраза')
    } finally {
      setBusy(false)
    }
  }

  async function handleCopy(field: 'login' | 'password', value: string) {
    if (!value) return
    await copyText(value)
    if (field === 'password') {
      onCopied(entry.id, entry.serviceName)
    }
    setCopiedField(field)
    window.setTimeout(() => setCopiedField(null), 1600)
  }

  async function handleBreachCheck() {
    if (!secret) return
    setCheckingBreach(true)
    setBreach(null)
    try {
      const result = await checkPasswordBreach(secret)
      setBreach(
        result.breached
          ? `Найден в утечках: ${result.count.toLocaleString('ru-RU')} раз`
          : 'В известных утечках не найден',
      )
    } catch (err) {
      setBreach(err instanceof Error ? err.message : 'Ошибка проверки')
    } finally {
      setCheckingBreach(false)
    }
  }

  async function handleDelete() {
    setBusy(true)
    try {
      await onDelete(entry.id)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить')
      setBusy(false)
      setConfirmDelete(false)
    }
  }

  const loginValue = entry.login.trim()

  return (
    <>
      <ModalShell title={entry.serviceName} onClose={onClose}>
        <div className="mb-4 flex flex-wrap gap-2">
          {entry.category ? (
            <span className="rounded-lg bg-fog px-2 py-1 text-xs font-medium text-ink/60">
              {entry.category}
            </span>
          ) : null}
          {entry.favorite ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="m12 3.6 2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.84l-4.8 2.52.92-5.34-3.88-3.78 5.36-.78L12 3.6Z"
                  fill="currentColor"
                />
              </svg>
              Избранное
            </span>
          ) : null}
        </div>

        <div className="mb-4">
          <FieldLabel>Логин</FieldLabel>
          <CopyField
            value={loginValue || 'Не указан'}
            mono={false}
            canCopy={Boolean(loginValue)}
            copied={copiedField === 'login'}
            onCopy={() => void handleCopy('login', loginValue)}
          />
        </div>

        {entry.note.trim() ? (
          <div className="mb-4 overflow-hidden rounded-2xl border border-fog/80 bg-gradient-to-br from-white to-mist/80">
            <div className="border-b border-fog/70 px-3.5 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                Заметка
              </p>
            </div>
            <p className="whitespace-pre-wrap px-3.5 py-3 text-[15px] leading-relaxed text-ink/75">
              {entry.note.trim()}
            </p>
          </div>
        ) : null}

        {secret === null ? (
          <form className="space-y-4" onSubmit={handleUnlock} autoComplete="off">
            <div>
              <FieldLabel>Ключевая фраза</FieldLabel>
              <TextInput
                type="text"
                required
                noAutofill
                name="vault-unlock-passphrase"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Фраза, которую указывали при создании"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Проверяем…' : 'Показать пароль'}
            </Button>
          </form>
        ) : (
          <div className="space-y-3 animate-scale-in">
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-ink/80">Пароль</span>
                <button
                  type="button"
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-ink/70 transition hover:bg-mist hover:text-ink"
                  onClick={() => setRevealed((v) => !v)}
                >
                  {revealed ? 'Скрыть' : 'Показать'}
                </button>
              </div>
              <CopyField
                value={revealed ? secret : '••••••••••••••••'}
                mono
                canCopy
                copied={copiedField === 'password'}
                onCopy={() => void handleCopy('password', secret)}
              />
            </div>

            <p className="text-xs text-ink/45">
              Буфер обмена очистится через 30 секунд после копирования
            </p>

            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={checkingBreach}
              onClick={() => void handleBreachCheck()}
            >
              {checkingBreach ? 'Проверка…' : 'Проверить утечки'}
            </Button>

            {breach && (
              <p
                className={[
                  'rounded-xl px-3 py-2 text-sm',
                  breach.includes('Найден')
                    ? 'bg-danger-soft text-danger'
                    : 'bg-teal/10 text-teal-deep',
                ].join(' ')}
              >
                {breach}
              </p>
            )}
          </div>
        )}

        <div className="mt-6 space-y-2 border-t border-fog pt-4">
          <Button type="button" variant="secondary" className="w-full" onClick={onEdit}>
            Редактировать
          </Button>
          <Button
            type="button"
            variant="danger"
            className="w-full"
            onClick={() => setConfirmDelete(true)}
            disabled={busy}
          >
            Удалить запись
          </Button>
        </div>
      </ModalShell>

      {confirmDelete && (
        <ConfirmDialog
          danger
          title="Удалить запись?"
          description={<>«{entry.serviceName}» будет удалена безвозвратно.</>}
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          busy={busy}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void handleDelete()}
        />
      )}
    </>
  )
}

function CopyField({
  value,
  mono,
  canCopy,
  copied,
  onCopy,
}: {
  value: string
  mono?: boolean
  canCopy: boolean
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-xl border border-fog bg-white/90 py-1.5 pl-3.5 pr-1.5">
      <div
        className={[
          'min-w-0 flex-1 break-all py-1 text-[15px] text-ink',
          mono ? 'font-mono tracking-wide' : '',
        ].join(' ')}
      >
        {value}
      </div>
      <button
        type="button"
        disabled={!canCopy}
        onClick={onCopy}
        title={copied ? 'Скопировано' : 'Скопировать'}
        aria-label={copied ? 'Скопировано' : 'Скопировать'}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink/70 transition hover:bg-mist hover:text-ink disabled:cursor-not-allowed disabled:text-ink/25"
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  )
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m5 12 5 5L20 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
