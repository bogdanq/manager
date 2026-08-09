import { useCallback, useEffect, useState } from 'react'
import type { CopyHistoryItem } from '../types'

const MAX_ITEMS = 30

function storageKey(uid: string) {
  return `vault-copy-history:${uid}`
}

function readHistory(uid: string): CopyHistoryItem[] {
  try {
    const raw = localStorage.getItem(storageKey(uid))
    if (!raw) return []
    return JSON.parse(raw) as CopyHistoryItem[]
  } catch {
    return []
  }
}

export function useCopyHistory(uid: string | undefined) {
  const [items, setItems] = useState<CopyHistoryItem[]>([])

  useEffect(() => {
    if (!uid) {
      setItems([])
      return
    }
    setItems(readHistory(uid))
  }, [uid])

  const recordCopy = useCallback(
    (entryId: string, serviceName: string) => {
      if (!uid) return

      setItems((prev) => {
        const next: CopyHistoryItem[] = [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            entryId,
            serviceName,
            at: Date.now(),
          },
          ...prev,
        ].slice(0, MAX_ITEMS)

        localStorage.setItem(storageKey(uid), JSON.stringify(next))
        return next
      })
    },
    [uid],
  )

  const clearHistory = useCallback(() => {
    if (!uid) return
    localStorage.removeItem(storageKey(uid))
    setItems([])
  }, [uid])

  return { items, recordCopy, clearHistory }
}
