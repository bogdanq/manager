export type StrengthLevel = {
  score: 0 | 1 | 2 | 3 | 4
  label: string
  color: string
}

export function passphraseStrength(value: string): StrengthLevel {
  const length = value.length
  if (!length) {
    return { score: 0, label: 'Введите пароль', color: 'bg-ink/15' }
  }

  let score = 0
  if (length >= 8) score += 1
  if (length >= 12) score += 1
  if (length >= 16) score += 1
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1
  if (/\s/.test(value)) score += 1

  const normalized = Math.min(4, Math.floor(score / 1.5)) as 0 | 1 | 2 | 3 | 4

  const map: Record<0 | 1 | 2 | 3 | 4, Omit<StrengthLevel, 'score'>> = {
    0: { label: 'Очень слабая', color: 'bg-danger' },
    1: { label: 'Слабая', color: 'bg-orange-400' },
    2: { label: 'Средняя', color: 'bg-amber-400' },
    3: { label: 'Хорошая', color: 'bg-teal-soft' },
    4: { label: 'Надёжная', color: 'bg-teal' },
  }

  return { score: normalized, ...map[normalized] }
}
