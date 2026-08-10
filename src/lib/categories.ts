export const DEFAULT_CATEGORIES = [
  'Личное',
  'Работа',
  'Финансы',
  'Соцсети',
  'Другое',
] as const

export const MAX_CATEGORIES = 10

/** @deprecated используйте DEFAULT_CATEGORIES / useCategories */
export const CATEGORIES = DEFAULT_CATEGORIES

export type Category = string

function storageKey(uid: string) {
  return `vault-categories:${uid}`
}

function readStorage(getter: () => string | null): string | null {
  try {
    return getter()
  } catch {
    return null
  }
}

function writeStorage(setter: () => void) {
  try {
    setter()
  } catch {
    // Safari private mode / blocked storage
  }
}

export function readStoredCategories(uid: string): string[] | null {
  const raw = readStorage(() => localStorage.getItem(storageKey(uid)))
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return null
    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter(Boolean)
  } catch {
    return null
  }
}

export function writeStoredCategories(uid: string, categories: string[]) {
  writeStorage(() =>
    localStorage.setItem(storageKey(uid), JSON.stringify(categories.slice(0, MAX_CATEGORIES))),
  )
}

export function normalizeCategoryName(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

export function mergeCategoryLists(
  stored: string[] | null,
  fromEntries: string[] = [],
): string[] {
  const base = stored && stored.length > 0 ? stored : [...DEFAULT_CATEGORIES]
  const merged: string[] = []
  const seen = new Set<string>()

  for (const item of [...base, ...fromEntries]) {
    const name = normalizeCategoryName(item)
    if (!name) continue
    const key = name.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(name)
  }

  return merged
}
