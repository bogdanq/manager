import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import type { PasswordEntry } from '../types'

const ACTION_WIDTH = 148
const OPEN_THRESHOLD = 56

type Props = {
  entries: PasswordEntry[]
  emptyText?: string
  onOpen: (entry: PasswordEntry) => void
  onToggleFavorite: (entry: PasswordEntry) => void
  onEdit: (entry: PasswordEntry) => void
  onDelete: (entry: PasswordEntry) => void
}

export function PasswordList({
  entries,
  emptyText = 'Ничего не найдено',
  onOpen,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  const [openId, setOpenId] = useState<string | null>(null)

  if (entries.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-teal/25 bg-white px-5 py-12 text-center animate-fade-in">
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
          open={openId === entry.id}
          onOpenChange={(next) => setOpenId(next ? entry.id : null)}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
          onEdit={onEdit}
          onDelete={onDelete}
          style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
        />
      ))}
    </ul>
  )
}

function PasswordRow({
  entry,
  open,
  onOpenChange,
  onOpen,
  onToggleFavorite,
  onEdit,
  onDelete,
  style,
}: {
  entry: PasswordEntry
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpen: (entry: PasswordEntry) => void
  onToggleFavorite: (entry: PasswordEntry) => void
  onEdit: (entry: PasswordEntry) => void
  onDelete: (entry: PasswordEntry) => void
  style?: CSSProperties
}) {
  const [hintVisible, setHintVisible] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const clicksRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const startXRef = useRef(0)
  const startYRef = useRef(0)
  const startOffsetRef = useRef(0)
  const offsetRef = useRef(0)
  const axisRef = useRef<'x' | 'y' | null>(null)
  const movedRef = useRef(false)
  const draggingRef = useRef(false)
  const pointerIdRef = useRef<number | null>(null)

  function setPanelOffset(value: number, withTransition: boolean) {
    offsetRef.current = value
    const panel = panelRef.current
    if (!panel) return
    panel.style.transition = withTransition ? 'transform 180ms ease-out' : 'none'
    panel.style.transform = `translate3d(${value}px, 0, 0)`
  }

  useEffect(() => {
    if (draggingRef.current) return
    setPanelOffset(open ? -ACTION_WIDTH : 0, true)
  }, [open])

  function handleTitleClick() {
    if (movedRef.current) return

    if (open) {
      onOpenChange(false)
      return
    }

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

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    // На мыши swipe ломает click — жесты только для touch/pen
    if (event.pointerType === 'mouse') return

    pointerIdRef.current = event.pointerId
    startXRef.current = event.clientX
    startYRef.current = event.clientY
    startOffsetRef.current = open ? -ACTION_WIDTH : offsetRef.current
    axisRef.current = null
    movedRef.current = false
    draggingRef.current = true
    setPanelOffset(startOffsetRef.current, false)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId || !draggingRef.current) return

    const dx = event.clientX - startXRef.current
    const dy = event.clientY - startYRef.current

    if (!axisRef.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      axisRef.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (axisRef.current === 'y') {
        draggingRef.current = false
        pointerIdRef.current = null
        return
      }
    }

    if (axisRef.current !== 'x') return

    movedRef.current = true
    const next = Math.min(0, Math.max(-ACTION_WIDTH, startOffsetRef.current + dx))
    setPanelOffset(next, false)
  }

  function finishDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId) return

    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }

    const wasHorizontal = axisRef.current === 'x'
    pointerIdRef.current = null
    draggingRef.current = false
    axisRef.current = null

    if (!wasHorizontal) return

    const shouldOpen = offsetRef.current <= -OPEN_THRESHOLD
    onOpenChange(shouldOpen)
    setPanelOffset(shouldOpen ? -ACTION_WIDTH : 0, true)

    if (movedRef.current) {
      window.setTimeout(() => {
        movedRef.current = false
      }, 0)
    }
  }

  const initial = entry.serviceName.trim().charAt(0).toUpperCase() || '?'

  return (
    <li className="animate-slide-up" style={style}>
      <div className="relative overflow-hidden rounded-2xl border border-fog bg-white shadow-sm shadow-ink/5">
        <div className="absolute inset-y-0 right-0 flex w-[148px]">
          <button
            type="button"
            className="flex w-[74px] flex-col items-center justify-center gap-1 bg-teal text-xs font-semibold text-white transition hover:bg-mist hover:text-ink"
            onClick={() => {
              onOpenChange(false)
              onEdit(entry)
            }}
          >
            <EditIcon />
            Изменить
          </button>
          <button
            type="button"
            className="flex w-[74px] flex-col items-center justify-center gap-1 bg-danger text-xs font-semibold text-white transition hover:bg-mist hover:text-ink"
            onClick={() => {
              onOpenChange(false)
              onDelete(entry)
            }}
          >
            <TrashIcon />
            Удалить
          </button>
        </div>

        <div
          ref={panelRef}
          className="relative bg-white touch-pan-y will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0)' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
        >
          <div className="relative bg-white">
            <button
              type="button"
              onClick={handleTitleClick}
              className="min-w-0 w-full bg-white px-4 py-3.5 pr-14 text-left touch-pan-y"
            >
              <span className="flex items-start gap-3">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-sm font-bold text-teal-deep">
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
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-ink/55">
                    <UserGlyph />
                    <span className="truncate">
                      {entry.login.trim() || 'Логин не указан'}
                    </span>
                  </span>
                </span>
              </span>

              {entry.note.trim() ? (
                <span className="mt-3 block rounded-xl border border-fog/80 bg-mist/70 px-3 py-2">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-ink/35">
                    Заметка
                  </span>
                  <span className="line-clamp-3 whitespace-pre-wrap text-[13px] leading-snug text-ink/70">
                    {entry.note.trim()}
                  </span>
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={handleFavorite}
              className={[
                'absolute right-2.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl text-ink/25 transition hover:bg-mist hover:text-ink',
                entry.favorite ? 'text-amber-500' : '',
              ].join(' ')}
              aria-label={entry.favorite ? 'Убрать из избранного' : 'В избранное'}
              title={entry.favorite ? 'Убрать из избранного' : 'В избранное'}
            >
              <StarIcon filled={Boolean(entry.favorite)} />
            </button>
          </div>

          {hintVisible && (
            <div className="border-t border-fog bg-mist px-4 py-2.5 text-sm text-teal-deep animate-fade-in">
              <span className="font-medium">Подсказка: </span>
              {entry.hint.trim() ? entry.hint : 'Подсказка не задана'}
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

function StarIcon({ filled }: { filled: boolean }) {
  if (filled) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
        <path
          d="m12 3.6 2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.84l-4.8 2.52.92-5.34-3.88-3.78 5.36-.78L12 3.6Z"
          fill="currentColor"
        />
      </svg>
    )
  }

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="m12 3.6 2.4 4.86 5.36.78-3.88 3.78.92 5.34L12 15.84l-4.8 2.52.92-5.34-3.88-3.78 5.36-.78L12 3.6Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UserGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 opacity-70">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 18.5c1.8-3 4.2-4.5 7-4.5s5.2 1.5 7 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m13.5 6.5 3 3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 7h14M10 11v6M14 11v6M7 7l1 12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
