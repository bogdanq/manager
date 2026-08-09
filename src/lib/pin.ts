import { pbkdf2Async } from '@noble/hashes/pbkdf2.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'

const PIN_LENGTH = 6
const ITERATIONS = 120_000

type StoredPin = {
  salt: string
  hash: string
}

function pinKey(uid: string) {
  return `vault-pin:${uid}`
}

function sessionKey(uid: string) {
  return `vault-pin-session:${uid}`
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!)
  }
  return btoa(binary)
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function hashPin(pin: string, salt: Uint8Array): Promise<string> {
  const derived = await pbkdf2Async(sha256, utf8ToBytes(pin), salt, {
    c: ITERATIONS,
    dkLen: 32,
    asyncTick: 16,
  })
  return bytesToHex(derived)
}

function readStorage(getter: () => string | null): string | null {
  try {
    return getter()
  } catch {
    return null
  }
}

function writeStorage(setter: () => void) {
  try {
    setter()
  } catch {
    // Safari private mode / blocked storage
  }
}

export function isValidPin(pin: string): boolean {
  return /^\d{6}$/.test(pin)
}

export function hasStoredPin(uid: string): boolean {
  return Boolean(readStorage(() => localStorage.getItem(pinKey(uid))))
}

export function isSessionUnlocked(uid: string): boolean {
  return readStorage(() => sessionStorage.getItem(sessionKey(uid))) === '1'
}

export function markSessionUnlocked(uid: string) {
  writeStorage(() => sessionStorage.setItem(sessionKey(uid), '1'))
}

export function clearSessionUnlock(uid: string) {
  writeStorage(() => sessionStorage.removeItem(sessionKey(uid)))
}

export async function savePin(uid: string, pin: string) {
  if (!isValidPin(pin)) {
    throw new Error('PIN должен состоять из 6 цифр')
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const payload: StoredPin = {
    salt: toBase64(salt),
    hash: await hashPin(pin, salt),
  }
  writeStorage(() => localStorage.setItem(pinKey(uid), JSON.stringify(payload)))
  if (!hasStoredPin(uid)) {
    throw new Error('Не удалось сохранить код на этом устройстве')
  }
  markSessionUnlocked(uid)
}

export async function verifyPin(uid: string, pin: string): Promise<boolean> {
  const raw = readStorage(() => localStorage.getItem(pinKey(uid)))
  if (!raw || !isValidPin(pin)) return false

  try {
    const stored = JSON.parse(raw) as StoredPin
    const hash = await hashPin(pin, fromBase64(stored.salt))
    return hash === stored.hash
  } catch {
    return false
  }
}

export function clearPin(uid: string) {
  writeStorage(() => localStorage.removeItem(pinKey(uid)))
  clearSessionUnlock(uid)
}

export { PIN_LENGTH }
