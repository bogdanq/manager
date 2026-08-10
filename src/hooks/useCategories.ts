import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_CATEGORIES,
  MAX_CATEGORIES,
  mergeCategoryLists,
  normalizeCategoryName,
  readStoredCategories,
  writeStoredCategories,
} from '../lib/categories'

export function useCategories(uid: string | undefined, entryCategories: string[] = []) {
  const [stored, setStored] = useState<string[] | null>(null)

  useEffect(() => {
    if (!uid) {
      setStored(null)
      return
    }
    setStored(readStoredCategories(uid))
  }, [uid])

  const categories = useMemo(
    () => mergeCategoryLists(stored, entryCategories),
    [stored, entryCategories],
  )

  const addCategory = useCallback(
    (rawName: string): string | null => {
      if (!uid) return 'Нет пользователя'

      const name = normalizeCategoryName(rawName)
      if (!name) return 'Введите название категории'
      if (name.length > 32) return 'Слишком длинное название'

      const current = mergeCategoryLists(stored ?? readStoredCategories(uid), entryCategories)
      const exists = current.some((item) => item.toLowerCase() === name.toLowerCase())
      if (exists) return 'Такая категория уже есть'
      if (current.length >= MAX_CATEGORIES) {
        return `Можно не больше ${MAX_CATEGORIES} категорий`
      }

      const next = [...current, name]
      writeStoredCategories(uid, next)
      setStored(next)
      return null
    },
    [uid, stored, entryCategories],
  )

  const canAdd = categories.length < MAX_CATEGORIES

  return {
    categories,
    canAdd,
    maxCategories: MAX_CATEGORIES,
    addCategory,
    defaults: DEFAULT_CATEGORIES,
  }
}
