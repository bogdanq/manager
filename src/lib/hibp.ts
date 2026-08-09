import { sha1 } from '@noble/hashes/legacy.js'
import { bytesToHex } from '@noble/hashes/utils.js'

export type BreachCheckResult = {
  breached: boolean
  count: number
}

/** k-anonymity API Have I Been Pwned — пароль на сервер не уходит целиком */
export async function checkPasswordBreach(password: string): Promise<BreachCheckResult> {
  const hash = bytesToHex(sha1(new TextEncoder().encode(password))).toUpperCase()
  const prefix = hash.slice(0, 5)
  const suffix = hash.slice(5)

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { 'Add-Padding': 'true' },
  })

  if (!response.ok) {
    throw new Error('Не удалось проверить утечки')
  }

  const body = await response.text()
  const line = body.split('\n').find((row) => row.startsWith(suffix))

  if (!line) {
    return { breached: false, count: 0 }
  }

  const count = Number(line.split(':')[1]?.trim() ?? 0)
  return { breached: count > 0, count }
}
