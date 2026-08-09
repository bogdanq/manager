const CLEAR_AFTER_MS = 30_000

let clearTimer: number | null = null
let lastCopied = ''

export async function copyText(
  text: string,
  options?: { clearAfterMs?: number },
): Promise<void> {
  await navigator.clipboard.writeText(text)
  lastCopied = text

  if (clearTimer) {
    window.clearTimeout(clearTimer)
  }

  const delay = options?.clearAfterMs ?? CLEAR_AFTER_MS
  clearTimer = window.setTimeout(() => {
    void clearClipboardIfMatches(text)
  }, delay)
}

async function clearClipboardIfMatches(expected: string) {
  try {
    const current = await navigator.clipboard.readText()
    if (current === expected || current === lastCopied) {
      await navigator.clipboard.writeText('')
    }
  } catch {
    // Нет разрешения на чтение буфера — пропускаем очистку
  } finally {
    clearTimer = null
  }
}
