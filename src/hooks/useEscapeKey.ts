import { useEffect } from 'react'

/** Закрытие оверлея по Escape. `capture` — для верхнего диалога поверх другой модалки. */
export function useEscapeKey(
  onEscape: () => void,
  options?: { enabled?: boolean; capture?: boolean },
) {
  const enabled = options?.enabled ?? true
  const capture = options?.capture ?? false

  useEffect(() => {
    if (!enabled) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      if (capture) {
        event.stopImmediatePropagation()
      }
      onEscape()
    }

    window.addEventListener('keydown', onKeyDown, capture)
    return () => window.removeEventListener('keydown', onKeyDown, capture)
  }, [onEscape, enabled, capture])
}
