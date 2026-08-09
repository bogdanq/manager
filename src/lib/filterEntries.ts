import type { PasswordEntry, SortMode } from '../types'

export function filterAndSortEntries(
  entries: PasswordEntry[],
  options: {
    query: string
    category: string
    sort: SortMode
    favoritesOnly: boolean
  },
): PasswordEntry[] {
  const q = options.query.trim().toLowerCase()

  let list = entries.filter((entry) => {
    if (options.favoritesOnly && !entry.favorite) return false
    if (options.category && (entry.category || '') !== options.category) return false
    if (!q) return true
    return (
      entry.serviceName.toLowerCase().includes(q) ||
      entry.note.toLowerCase().includes(q) ||
      (entry.category || '').toLowerCase().includes(q)
    )
  })

  list = [...list].sort((a, b) => {
    if (Boolean(a.favorite) !== Boolean(b.favorite)) {
      return a.favorite ? -1 : 1
    }

    switch (options.sort) {
      case 'name-asc':
        return a.serviceName.localeCompare(b.serviceName, 'ru')
      case 'name-desc':
        return b.serviceName.localeCompare(a.serviceName, 'ru')
      case 'date-asc':
        return a.createdAt - b.createdAt
      case 'date-desc':
      default:
        return b.createdAt - a.createdAt
    }
  })

  return list
}
