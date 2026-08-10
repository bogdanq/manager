import { useState, type FormEvent } from 'react'
import { MAX_CATEGORIES } from '../lib/categories'
import type { PasswordEntry, PasswordEntryInput, PasswordEntryUpdate } from '../types'
import { PasswordGenerator } from './PasswordGenerator'
import { StrengthMeter } from './StrengthMeter'
import { Button, FieldLabel, ModalShell, Select, TextArea, TextInput } from './ui'

type CreateProps = {
  mode: 'create'
  categories: string[]
  canAddCategory: boolean
  onAddCategory: (name: string) => string | null
  onClose: () => void
  onSave: (input: PasswordEntryInput) => Promise<void>
}

type EditProps = {
  mode: 'edit'
  entry: PasswordEntry
  categories: string[]
  canAddCategory: boolean
  onAddCategory: (name: string) => string | null
  onClose: () => void
  onSave: (input: PasswordEntryUpdate) => Promise<void>
}

type Props = CreateProps | EditProps

export function EntryFormModal(props: Props) {
  const isEdit = props.mode === 'edit'
  const [serviceName, setServiceName] = useState(isEdit ? props.entry.serviceName : '')
  const [login, setLogin] = useState(isEdit ? props.entry.login : '')
  const [password, setPassword] = useState('')
  const [note, setNote] = useState(isEdit ? props.entry.note : '')
  const [hint, setHint] = useState(isEdit ? props.entry.hint : '')
  const [passphrase, setPassphrase] = useState('')
  const [category, setCategory] = useState(isEdit ? props.entry.category || '' : '')
  const [favorite, setFavorite] = useState(isEdit ? Boolean(props.entry.favorite) : false)
  const [changePassword, setChangePassword] = useState(false)
  const [showGenerator, setShowGenerator] = useState(!isEdit)
  const [showNewCategory, setShowNewCategory] = useState(false)
  const [newCategory, setNewCategory] = useState('')
  const [categoryError, setCategoryError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleAddCategory() {
    setCategoryError(null)
    const message = props.onAddCategory(newCategory)
    if (message) {
      setCategoryError(message)
      return
    }
    const name = newCategory.trim().replace(/\s+/g, ' ')
    setCategory(name)
    setNewCategory('')
    setShowNewCategory(false)
  }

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
          login,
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
          login,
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
          <FieldLabel>Логин</FieldLabel>
          <TextInput
            required
            noAutofill
            name="vault-login"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
            placeholder="email или имя пользователя"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <FieldLabel>Категория</FieldLabel>
            {props.canAddCategory ? (
              <Button
                type="button"
                variant="secondary"
                className="px-2.5 py-1 text-xs"
                onClick={() => {
                  setShowNewCategory((value) => !value)
                  setCategoryError(null)
                }}
              >
                {showNewCategory ? 'Скрыть' : '+ Своя категория'}
              </Button>
            ) : (
              <span className="text-xs text-ink/40">макс. {MAX_CATEGORIES}</span>
            )}
          </div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Без категории</option>
            {props.categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>

          {showNewCategory ? (
            <div className="mt-2 space-y-2 rounded-xl border border-fog bg-white/70 p-2.5">
              <div className="flex gap-2">
                <TextInput
                  noAutofill
                  name="vault-new-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Название категории"
                  className="flex-1"
                />
                <Button type="button" variant="secondary" onClick={handleAddCategory}>
                  Добавить
                </Button>
              </div>
              {categoryError ? (
                <p className="text-xs text-danger">{categoryError}</p>
              ) : (
                <p className="text-xs text-ink/45">
                  {props.categories.length}/{MAX_CATEGORIES} категорий
                </p>
              )}
            </div>
          ) : null}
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
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-ink/70 transition hover:bg-mist hover:text-ink"
                  onClick={() => setShowGenerator((v) => !v)}
                >
                  {showGenerator ? 'Скрыть генератор' : 'Генератор'}
                </button>
              </div>
              <TextInput
                required={!isEdit || changePassword}
                noAutofill
                type="text"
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
            placeholder="URL, доп. сведения… (хранится открыто)"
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
                  type="text"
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
