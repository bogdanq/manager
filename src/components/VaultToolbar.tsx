import { CATEGORIES, type SortMode } from '../types'
import { Select, TextInput } from './ui'

type Props = {
  query: string
  onQueryChange: (value: string) => void
  category: string
  onCategoryChange: (value: string) => void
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
        placeholder="Поиск по названию или заметке"
      />

      <div className="grid grid-cols-2 gap-2">
        <Select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="text-sm"
        >
          <option value="">Все категории</option>
          {CATEGORIES.map((item) => (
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

      <label className="inline-flex items-center gap-2 text-sm text-ink/65">
        <input
          type="checkbox"
          checked={favoritesOnly}
          onChange={(e) => onFavoritesOnlyChange(e.target.checked)}
          className="accent-teal"
        />
        Только избранное
      </label>
    </div>
  )
}
