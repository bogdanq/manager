import { useState, type FormEvent } from 'react'
import type { PasswordEntry, PasswordEntryInput, PasswordEntryUpdate } from '../types'
import { CATEGORIES } from '../types'
import { PasswordGenerator } from './PasswordGenerator'
import { StrengthMeter } from './StrengthMeter'
import { Button, FieldLabel, ModalShell, Select, TextArea, TextInput } from './ui'

type CreateProps = {
  mode: 'create'
  onClose: () => void
  onSave: (input: PasswordEntryInput) => Promise<void>
}

type EditProps = {
  mode: 'edit'
  entry: PasswordEntry
  onClose: () => void
  onSave: (input: PasswordEntryUpdate) => Promise<void>
}

type Props = CreateProps | EditProps

export function EntryFormModal(props: Props) {
  const isEdit = props.mode === 'edit'
  const [serviceName, setServiceName] = useState(isEdit ? props.entry.serviceName : '')
  const [password, setPassword] = useState('')
  const [note, setNote] = useState(isEdit ? props.entry.note : '')
  const [hint, setHint] = useState(isEdit ? props.entry.hint : '')
  const [passphrase, setPassphrase] = useState('')
  const [category, setCategory] = useState(isEdit ? props.entry.category || '' : '')
  const [favorite, setFavorite] = useState(isEdit ? Boolean(props.entry.favorite) : false)
  const [changePassword, setChangePassword] = useState(false)
  const [showGenerator, setShowGenerator] = useState(!isEdit)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (!isEdit || changePassword) {
      if (!password.trim()) {
        setError('Укажите пароль')
        return
      }
      if (!passphrase.trim()) {
        setError('Укажите ключевую фразу')
        return
      }
    }

    setSubmitting(true)
    await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
    try {
      if (props.mode === 'create') {
        await props.onSave({
          serviceName,
          password,
          note,
          hint,
          passphrase,
          favorite,
          category,
        })
      } else {
        await props.onSave({
          serviceName,
          note,
          hint,
          favorite,
          category,
          passphrase,
          newPassword: changePassword ? password : undefined,
        })
      }
      props.onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ModalShell title={isEdit ? 'Редактирование' : 'Новая запись'} onClose={props.onClose}>
      <form className="space-y-4" onSubmit={handleSubmit} autoComplete="off">
        <div>
          <FieldLabel>Название сервиса</FieldLabel>
          <TextInput
            required
            noAutofill
            name="vault-service"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="GitHub, Банк, Wi‑Fi…"
          />
        </div>

        <div>
          <FieldLabel>Категория</FieldLabel>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Без категории</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink/70">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
            className="accent-teal"
          />
          В избранное
        </label>

        {isEdit && (
          <label className="flex items-center gap-2 text-sm text-ink/70">
            <input
              type="checkbox"
              checked={changePassword}
              onChange={(e) => setChangePassword(e.target.checked)}
              className="accent-teal"
            />
            Сменить пароль (перешифровать)
          </label>
        )}

        {(!isEdit || changePassword) && (
          <>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <FieldLabel>Пароль</FieldLabel>
                <button
                  type="button"
                  className="text-xs font-semibold text-teal"
                  onClick={() => setShowGenerator((v) => !v)}
                >
                  {showGenerator ? 'Скрыть генератор' : 'Генератор'}
                </button>
              </div>
              <TextInput
                required={!isEdit || changePassword}
                noAutofill
                type="password"
                name="vault-secret"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Секрет, который нужно сохранить"
              />
              <StrengthMeter value={password} />
            </div>

            {showGenerator && (
              <PasswordGenerator onUse={(value) => setPassword(value)} />
            )}
          </>
        )}

        <div>
          <FieldLabel>Заметка</FieldLabel>
          <TextArea
            rows={3}
            noAutofill
            name="vault-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Логин, URL или любая заметка (хранится открыто)"
          />
        </div>

        {(!isEdit || changePassword) && (
          <div className="rounded-2xl border border-teal/20 bg-teal/5 p-3.5">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-teal-deep/80">
              Шифрование
            </p>
            <div className="space-y-3">
              <div>
                <FieldLabel>Ключевая фраза</FieldLabel>
                <TextInput
                  required
                  noAutofill
                  type="password"
                  name="vault-passphrase"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Нигде не сохраняется"
                />
              </div>
              <div>
                <FieldLabel>Подсказка к фразе</FieldLabel>
                <TextInput
                  noAutofill
                  name="vault-hint"
                  value={hint}
                  onChange={(e) => setHint(e.target.value)}
                  placeholder="Например: кличка питомца + год"
                />
              </div>
            </div>
          </div>
        )}

        {isEdit && !changePassword && (
          <div>
            <FieldLabel>Подсказка к фразе</FieldLabel>
            <TextInput
              noAutofill
              name="vault-hint"
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Например: кличка питомца + год"
            />
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
        )}

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="secondary" className="flex-1" onClick={props.onClose}>
            Отмена
          </Button>
          <Button type="submit" className="flex-1" disabled={submitting}>
            {submitting ? 'Сохраняем…' : 'Сохранить'}
          </Button>
        </div>
      </form>
    </ModalShell>
  )
}
