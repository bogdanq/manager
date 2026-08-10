import type { SortMode } from '../types'
import { Select, TextInput } from './ui'

type Props = {
  query: string
  onQueryChange: (value: string) => void
  category: string
  onCategoryChange: (value: string) => void
  categories: string[]
  sort: SortMode
  onSortChange: (value: SortMode) => void
  favoritesOnly: boolean
  onFavoritesOnlyChange: (value: boolean) => void
}

export function VaultToolbar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categories,
  sort,
  onSortChange,
  favoritesOnly,
  onFavoritesOnlyChange,
}: Props) {
  return (
    <div className="mb-4 space-y-2 animate-fade-in">
      <TextInput
        noAutofill
        name="vault-search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Поиск по названию, логину или заметке"
      />

      <div className="grid grid-cols-2 gap-2">
        <Select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="text-sm"
        >
          <option value="">Все категории</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>

        <Select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortMode)}
          className="text-sm"
        >
          <option value="date-desc">Сначала новые</option>
          <option value="date-asc">Сначала старые</option>
          <option value="name-asc">Имя А→Я</option>
          <option value="name-desc">Имя Я→А</option>
        </Select>
      </div>

      <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-fog/80 bg-white/70 px-3 py-2 text-sm text-ink/70 transition hover:bg-mist hover:text-ink">
        <input
          type="checkbox"
          checked={favoritesOnly}
          onChange={(e) => onFavoritesOnlyChange(e.target.checked)}
          className="accent-amber-500"
        />
        <span className="inline-flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden className="text-amber-500">
            <path
              d="m12 3.6 2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.84l-4.8 2.52.92-5.34-3.88-3.78 5.36-.78L12 3.6Z"
              fill="currentColor"
            />
          </svg>
          Только избранное
        </span>
      </label>
    </div>
  )
}
