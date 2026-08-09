import { useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import type { PasswordEntry } from '../types'

type Props = {
  entries: PasswordEntry[]
  emptyText?: string
  onOpen: (entry: PasswordEntry) => void
  onToggleFavorite: (entry: PasswordEntry) => void
}

export function PasswordList({
  entries,
  emptyText = 'Ничего не найдено',
  onOpen,
  onToggleFavorite,
}: Props) {
  if (entries.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-teal/25 bg-white/50 px-5 py-12 text-center animate-fade-in">
        <p className="text-lg font-semibold text-ink">{emptyText}</p>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {entries.map((entry, index) => (
        <PasswordRow
          key={entry.id}
          entry={entry}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        />
      ))}
    </ul>
  )
}

function PasswordRow({
  entry,
  onOpen,
  onToggleFavorite,
  style,
}: {
  entry: PasswordEntry
  onOpen: (entry: PasswordEntry) => void
  onToggleFavorite: (entry: PasswordEntry) => void
  style?: CSSProperties
}) {
  const [hintVisible, setHintVisible] = useState(false)
  const clicksRef = useRef(0)
  const timerRef = useRef<number | null>(null)

  function handleTitleClick() {
    clicksRef.current += 1

    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
    }

    if (clicksRef.current >= 3) {
      clicksRef.current = 0
      setHintVisible(true)
      window.setTimeout(() => setHintVisible(false), 4000)
      return
    }

    timerRef.current = window.setTimeout(() => {
      if (clicksRef.current === 1) {
        onOpen(entry)
      }
      clicksRef.current = 0
    }, 280)
  }

  function handleFavorite(event: MouseEvent) {
    event.stopPropagation()
    onToggleFavorite(entry)
  }

  const initial = entry.serviceName.trim().charAt(0).toUpperCase() || '?'

  return (
    <li className="animate-slide-up" style={style}>
      <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/80 shadow-sm shadow-ink/5 transition hover:border-teal/25 hover:shadow-md hover:shadow-teal/10">
        <div className="flex items-stretch">
          <button
            type="button"
            onClick={handleTitleClick}
            className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-sm font-bold text-teal-deep">
              {initial}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-[15px] font-semibold text-ink">
                  {entry.serviceName}
                </span>
                {entry.category ? (
                  <span className="shrink-0 rounded-md bg-fog px-1.5 py-0.5 text-[10px] font-medium text-ink/50">
                    {entry.category}
                  </span>
                ) : null}
              </span>
              {entry.note.trim() ? (
                <span className="mt-0.5 block truncate text-xs text-ink/50">{entry.note}</span>
              ) : null}
            </span>
          </button>

          <button
            type="button"
            onClick={handleFavorite}
            className="px-3 text-lg text-amber-500 transition hover:bg-amber-50"
            aria-label={entry.favorite ? 'Убрать из избранного' : 'В избранное'}
            title={entry.favorite ? 'Убрать из избранного' : 'В избранное'}
          >
            {entry.favorite ? '★' : '☆'}
          </button>
        </div>

        {hintVisible && (
          <div className="border-t border-fog bg-teal/5 px-4 py-2.5 text-sm text-teal-deep animate-fade-in">
            <span className="font-medium">Подсказка: </span>
            {entry.hint.trim() ? entry.hint : 'Подсказка не задана'}
          </div>
        )}
      </div>
    </li>
  )
}
