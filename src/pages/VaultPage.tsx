import { useEffect, useMemo, useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { CopyHistoryPanel } from '../components/CopyHistoryPanel'
import { EntryFormModal } from '../components/EntryFormModal'
import { PasswordList } from '../components/PasswordList'
import { PinPad } from '../components/PinPad'
import { VaultToolbar } from '../components/VaultToolbar'
import { ViewPasswordModal } from '../components/ViewPasswordModal'
import { Button } from '../components/ui'
import { useAuth } from '../contexts/AuthContext'
import { useCategories } from '../hooks/useCategories'
import { useCopyHistory } from '../hooks/useCopyHistory'
import { usePasswords } from '../hooks/usePasswords'
import { usePinLock } from '../hooks/usePinLock'
import { downloadBackup, parseBackupFile } from '../lib/backup'
import { filterAndSortEntries } from '../lib/filterEntries'
import { clearSessionUnlock } from '../lib/pin'
import type { PasswordEntry, SortMode } from '../types'

export function VaultPage() {
  const { user, logout } = useAuth()
  const {
    entries,
    loading,
    error,
    createEntry,
    updateEntry,
    toggleFavorite,
    deleteEntry,
    importBackup,
  } = usePasswords(user?.uid)
  const { items: copyHistory, recordCopy, clearHistory } = useCopyHistory(user?.uid)
  const entryCategories = useMemo(
    () => entries.map((entry) => entry.category || '').filter(Boolean),
    [entries],
  )
  const { categories, canAdd, addCategory } = useCategories(user?.uid, entryCategories)
  const {
    ready,
    mode,
    locked,
    lockTick,
    pinEnabled,
    lock,
    startPinSetup,
    skipPinSetup,
    submitSetupPin,
    submitConfirmPin,
    submitUnlockPin,
  } = usePinLock(user?.uid)

  const [showAdd, setShowAdd] = useState(false)
  const [selected, setSelected] = useState<PasswordEntry | null>(null)
  const [editing, setEditing] = useState<PasswordEntry | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState<SortMode>('date-desc')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [lockSignal, setLockSignal] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pinError, setPinError] = useState<string | null>(null)
  const [pinBusy, setPinBusy] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<PasswordEntry | null>(null)
  const [deleting, setDeleting] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (lockTick === 0 && !locked) return
    setSelected(null)
    setEditing(null)
    setShowAdd(false)
    setShowHistory(false)
    setPendingDelete(null)
    setPinError(null)
    setPinBusy(false)
    setLockSignal((value) => value + 1)
  }, [locked, lockTick])

  const visibleEntries = useMemo(
    () =>
      filterAndSortEntries(entries, {
        query,
        category,
        sort,
        favoritesOnly,
      }),
    [entries, query, category, sort, favoritesOnly],
  )

  async function handleImport(file: File | undefined) {
    if (!file) return
    setActionError(null)
    try {
      const backup = await parseBackupFile(file)
      await importBackup(backup)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Не удалось импортировать')
    }
  }

  async function handleLogout() {
    if (user?.uid) {
      clearSessionUnlock(user.uid)
    }
    await logout()
  }

  async function handlePinSubmit(pin: string) {
    setPinError(null)
    if (mode === 'setup') {
      submitSetupPin(pin)
      return
    }
    if (mode === 'confirm' || mode === 'unlock') {
      setPinBusy(true)
      try {
        const message =
          mode === 'confirm' ? await submitConfirmPin(pin) : await submitUnlockPin(pin)
        if (message) setPinError(message)
      } finally {
        setPinBusy(false)
      }
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-10 w-10 animate-pulse rounded-2xl bg-teal/30" />
      </div>
    )
  }

  if (mode !== 'open') {
    return (
      <PinPad
        mode={mode}
        error={pinError}
        busy={pinBusy}
        onClearError={() => setPinError(null)}
        onSkip={mode === 'setup' ? skipPinSetup : undefined}
        onSubmit={(pin) => {
          void handlePinSubmit(pin)
        }}
      />
    )
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg px-4 pb-28 pt-6 sm:pt-10">
      <header className="mb-5 flex items-start justify-between gap-3 animate-fade-in">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">Vault</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Мой сейф
          </h1>
          <p className="mt-1 truncate text-sm text-ink/50">{user?.email}</p>
        </div>
        <div className="flex shrink-0 items-center rounded-2xl border border-fog/80 bg-white/70 p-1 shadow-sm shadow-ink/5">
          {!pinEnabled ? (
            <button
              type="button"
              onClick={startPinSetup}
              title="Установить PIN-код"
              className="rounded-xl px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-mist hover:text-ink"
            >
              PIN
            </button>
          ) : (
            <button
              type="button"
              onClick={lock}
              title="Заблокировать сейф"
              className="rounded-xl px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-mist hover:text-ink"
            >
              Блок
            </button>
          )}
          <div className="mx-0.5 h-5 w-px bg-fog" aria-hidden />
          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Выйти из аккаунта"
            className="rounded-xl px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-mist hover:text-ink"
          >
            Выйти
          </button>
        </div>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={() => setShowHistory(true)}>
          История
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => downloadBackup(entries)}
          disabled={entries.length === 0}
        >
          Экспорт
        </Button>
        <Button type="button" variant="secondary" onClick={() => importRef.current?.click()}>
          Импорт
        </Button>
        <input
          ref={importRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            void handleImport(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      <VaultToolbar
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        categories={categories}
        sort={sort}
        onSortChange={setSort}
        favoritesOnly={favoritesOnly}
        onFavoritesOnlyChange={setFavoritesOnly}
      />

      {(error || actionError) && (
        <p className="mb-4 rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
          {error || actionError}
        </p>
      )}

      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-[68px] animate-pulse rounded-2xl bg-white/70"
              style={{ animationDelay: `${key * 80}ms` }}
            />
          ))}
        </div>
      ) : (
        <PasswordList
          entries={visibleEntries}
          emptyText={entries.length === 0 ? 'Добавьте первую запись в сейф' : 'Ничего не найдено'}
          onOpen={setSelected}
          onToggleFavorite={(entry) => {
            void toggleFavorite(entry.id, !entry.favorite)
          }}
          onEdit={setEditing}
          onDelete={setPendingDelete}
        />
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-mist via-mist/95 to-transparent px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
        <div className="mx-auto max-w-lg">
          <Button
            type="button"
            className="w-full shadow-lg shadow-teal/25"
            onClick={() => setShowAdd(true)}
          >
            + Добавить пароль
          </Button>
        </div>
      </div>

      {showAdd && (
        <EntryFormModal
          mode="create"
          categories={categories}
          canAddCategory={canAdd}
          onAddCategory={addCategory}
          onClose={() => setShowAdd(false)}
          onSave={createEntry}
        />
      )}

      {editing && (
        <EntryFormModal
          mode="edit"
          entry={editing}
          categories={categories}
          canAddCategory={canAdd}
          onAddCategory={addCategory}
          onClose={() => setEditing(null)}
          onSave={(input) => updateEntry(editing.id, input)}
        />
      )}

      {selected && (
        <ViewPasswordModal
          entry={selected}
          lockSignal={lockSignal}
          onClose={() => setSelected(null)}
          onDelete={deleteEntry}
          onEdit={() => {
            setEditing(selected)
            setSelected(null)
          }}
          onCopied={recordCopy}
        />
      )}

      {showHistory && (
        <CopyHistoryPanel
          items={copyHistory}
          onClear={clearHistory}
          onClose={() => setShowHistory(false)}
        />
      )}

      {pendingDelete && (
        <ConfirmDialog
          danger
          title="Удалить запись?"
          description={
            <>«{pendingDelete.serviceName}» будет удалена безвозвратно.</>
          }
          confirmLabel="Удалить"
          cancelLabel="Отмена"
          busy={deleting}
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            setDeleting(true)
            void deleteEntry(pendingDelete.id)
              .then(() => setPendingDelete(null))
              .catch((err) => {
                setActionError(err instanceof Error ? err.message : 'Не удалось удалить')
              })
              .finally(() => setDeleting(false))
          }}
        />
      )}
    </div>
  )
}
