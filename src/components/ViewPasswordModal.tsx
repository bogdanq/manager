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
  const [copied, setCopied] = useState(false)
  const [breach, setBreach] = useState<string | null>(null)
  const [checkingBreach, setCheckingBreach] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setSecret(null)
    setPassphrase('')
    setRevealed(false)
    setBreach(null)
    setError(null)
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

  async function handleCopy() {
    if (!secret) return
    await copyText(secret)
    onCopied(entry.id, entry.serviceName)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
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
          <span className="rounded-lg bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
            Избранное
          </span>
        ) : null}
      </div>

      {entry.note ? (
        <div className="mb-4 rounded-2xl bg-white/80 px-3.5 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink/40">Заметка</p>
          <p className="mt-1 whitespace-pre-wrap text-[15px] text-ink/80">{entry.note}</p>
        </div>
      ) : null}

      {secret === null ? (
        <form className="space-y-4" onSubmit={handleUnlock} autoComplete="off">
          <div>
            <FieldLabel>Ключевая фраза</FieldLabel>
            <TextInput
              type="password"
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
          <div className="rounded-2xl border border-teal/20 bg-white px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wide text-ink/40">Пароль</p>
              <button
                type="button"
                className="text-xs font-semibold text-teal"
                onClick={() => setRevealed((v) => !v)}
              >
                {revealed ? 'Скрыть' : 'Показать'}
              </button>
            </div>
            <p className="mt-2 break-all font-mono text-base tracking-wide text-ink">
              {revealed ? secret : '••••••••••••••••'}
            </p>
          </div>

          <p className="text-xs text-ink/45">
            Буфер обмена очистится через 30 секунд после копирования
          </p>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" onClick={() => void handleCopy()}>
              {copied ? 'Скопировано' : 'Копировать'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={checkingBreach}
              onClick={() => void handleBreachCheck()}
            >
              {checkingBreach ? 'Проверка…' : 'Утечки'}
            </Button>
          </div>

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
        description={
          <>
            «{entry.serviceName}» будет удалена безвозвратно.
          </>
        }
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
