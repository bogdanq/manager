export type GeneratorOptions = {
  length: number
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  symbols: boolean
}

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const NUMBERS = '23456789'
const SYMBOLS = '!@#$%&*?_+-='

function pick(chars: string): string {
  const bytes = new Uint8Array(1)
  crypto.getRandomValues(bytes)
  return chars[bytes[0]! % chars.length]!
}

export function generatePassword(options: GeneratorOptions): string {
  let pool = ''
  const required: string[] = []

  if (options.uppercase) {
    pool += UPPER
    required.push(pick(UPPER))
  }
  if (options.lowercase) {
    pool += LOWER
    required.push(pick(LOWER))
  }
  if (options.numbers) {
    pool += NUMBERS
    required.push(pick(NUMBERS))
  }
  if (options.symbols) {
    pool += SYMBOLS
    required.push(pick(SYMBOLS))
  }

  if (!pool) {
    pool = LOWER + NUMBERS
    required.push(pick(LOWER), pick(NUMBERS))
  }

  const length = Math.max(options.length, required.length)
  const chars = [...required]

  while (chars.length < length) {
    chars.push(pick(pool))
  }

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const bytes = new Uint8Array(1)
    crypto.getRandomValues(bytes)
    const j = bytes[0]! % (i + 1)
    ;[chars[i], chars[j]] = [chars[j]!, chars[i]!]
  }

  return chars.join('')
}
