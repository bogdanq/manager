import { onValue, push, ref, remove, set, update } from 'firebase/database'
import { useEffect, useState } from 'react'
import { encryptSecret } from '../lib/crypto'
import { db } from '../lib/firebase'
import type {
  PasswordEntry,
  PasswordEntryInput,
  PasswordEntryUpdate,
  VaultBackup,
} from '../types'

type RawEntry = Omit<PasswordEntry, 'id'>

function normalizeEntry(id: string, entry: RawEntry): PasswordEntry {
  return {
    id,
    serviceName: entry.serviceName ?? '',
    login: entry.login ?? '',
    note: entry.note ?? '',
    hint: entry.hint ?? '',
    ciphertext: entry.ciphertext,
    salt: entry.salt,
    iv: entry.iv,
    createdAt: entry.createdAt ?? 0,
    updatedAt: entry.updatedAt ?? entry.createdAt ?? 0,
    favorite: Boolean(entry.favorite),
    category: entry.category ?? '',
  }
}

export function usePasswords(uid: string | undefined) {
  const [entries, setEntries] = useState<PasswordEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!uid) {
      setEntries([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    let settled = false
    const entriesRef = ref(db, `users/${uid}/entries`)
    const unsubscribe = onValue(
      entriesRef,
      (snapshot) => {
        settled = true
        const value = snapshot.val() as Record<string, RawEntry> | null
        const list = value
          ? Object.entries(value).map(([id, entry]) => normalizeEntry(id, entry))
          : []
        setEntries(list)
        setError(null)
        setLoading(false)
      },
      (err) => {
        settled = true
        setError(err.message)
        setLoading(false)
      },
    )

    const timeout = window.setTimeout(() => {
      if (!settled) {
        setError('Не удалось загрузить сейф. Проверьте сеть и обновите страницу.')
        setLoading(false)
      }
    }, 12000)

    return () => {
      unsubscribe()
      window.clearTimeout(timeout)
    }
  }, [uid])

  async function createEntry(input: PasswordEntryInput) {
    if (!uid) throw new Error('Нет авторизации')
    if (!input.login.trim()) throw new Error('Укажите логин')

    const encrypted = await encryptSecret(input.password, input.passphrase)
    const now = Date.now()
    const newRef = push(ref(db, `users/${uid}/entries`))

    await set(newRef, {
      serviceName: input.serviceName.trim(),
      login: input.login.trim(),
      note: input.note.trim(),
      hint: input.hint.trim(),
      ciphertext: encrypted.ciphertext,
      salt: encrypted.salt,
      iv: encrypted.iv,
      createdAt: now,
      updatedAt: now,
      favorite: Boolean(input.favorite),
      category: input.category?.trim() ?? '',
    } satisfies RawEntry)
  }

  async function updateEntry(id: string, input: PasswordEntryUpdate) {
    if (!uid) throw new Error('Нет авторизации')
    if (!input.login.trim()) throw new Error('Укажите логин')

    const patch: Partial<RawEntry> = {
      serviceName: input.serviceName.trim(),
      login: input.login.trim(),
      note: input.note.trim(),
      hint: input.hint.trim(),
      favorite: input.favorite,
      category: input.category.trim(),
      updatedAt: Date.now(),
    }

    if (input.newPassword) {
      if (!input.passphrase.trim()) {
        throw new Error('Укажите ключевую фразу для нового пароля')
      }
      const encrypted = await encryptSecret(input.newPassword, input.passphrase)
      patch.ciphertext = encrypted.ciphertext
      patch.salt = encrypted.salt
      patch.iv = encrypted.iv
    }

    await update(ref(db, `users/${uid}/entries/${id}`), patch)
  }

  async function toggleFavorite(id: string, favorite: boolean) {
    if (!uid) throw new Error('Нет авторизации')
    await update(ref(db, `users/${uid}/entries/${id}`), {
      favorite,
      updatedAt: Date.now(),
    })
  }

  async function deleteEntry(id: string) {
    if (!uid) throw new Error('Нет авторизации')
    await remove(ref(db, `users/${uid}/entries/${id}`))
  }

  async function importBackup(backup: VaultBackup) {
    if (!uid) throw new Error('Нет авторизации')

    await Promise.all(
      backup.entries.map(async (entry) => {
        const newRef = push(ref(db, `users/${uid}/entries`))
        const now = Date.now()
        await set(newRef, {
          serviceName: entry.serviceName.trim(),
          login: entry.login?.trim() ?? '',
          note: entry.note?.trim() ?? '',
          hint: entry.hint?.trim() ?? '',
          ciphertext: entry.ciphertext,
          salt: entry.salt,
          iv: entry.iv,
          createdAt: entry.createdAt ?? now,
          updatedAt: now,
          favorite: Boolean(entry.favorite),
          category: entry.category ?? '',
        } satisfies RawEntry)
      }),
    )
  }

  return {
    entries,
    loading,
    error,
    createEntry,
    updateEntry,
    toggleFavorite,
    deleteEntry,
    importBackup,
  }
}
