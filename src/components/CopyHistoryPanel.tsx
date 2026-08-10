import type { CopyHistoryItem } from '../types'
import { useEscapeKey } from '../hooks/useEscapeKey'
import { Button } from './ui'

type Props = {
  items: CopyHistoryItem[]
  onClear: () => void
  onClose: () => void
}

export function CopyHistoryPanel({ items, onClear, onClose }: Props) {
  useEscapeKey(onClose)

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in">
      <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-mist p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 animate-sheet-up">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">История копирований</h2>
            <p className="mt-1 text-xs text-ink/45">Без самих паролей, только локально</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-ink/45 transition hover:bg-mist hover:text-ink"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink/50">Пока пусто</p>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5"
              >
                <p className="text-sm font-semibold text-ink">{item.serviceName}</p>
                <p className="text-xs text-ink/45">
                  {new Date(item.at).toLocaleString('ru-RU')}
                </p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-4 flex gap-2">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClear}>
            Очистить
          </Button>
          <Button type="button" className="flex-1" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      </div>
    </div>
  )
}
