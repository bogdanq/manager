import { pbkdf2 } from '@noble/hashes/pbkdf2.js'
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

function hashPin(pin: string, salt: Uint8Array): string {
  const derived = pbkdf2(sha256, utf8ToBytes(pin), salt, {
    c: ITERATIONS,
    dkLen: 32,
  })
  return bytesToHex(derived)
}

export function isValidPin(pin: string): boolean {
  return /^\d{6}$/.test(pin)
}

export function hasStoredPin(uid: string): boolean {
  return Boolean(localStorage.getItem(pinKey(uid)))
}

export function isSessionUnlocked(uid: string): boolean {
  return sessionStorage.getItem(sessionKey(uid)) === '1'
}

export function markSessionUnlocked(uid: string) {
  sessionStorage.setItem(sessionKey(uid), '1')
}

export function clearSessionUnlock(uid: string) {
  sessionStorage.removeItem(sessionKey(uid))
}

export function savePin(uid: string, pin: string) {
  if (!isValidPin(pin)) {
    throw new Error('PIN должен состоять из 6 цифр')
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const payload: StoredPin = {
    salt: toBase64(salt),
    hash: hashPin(pin, salt),
  }
  localStorage.setItem(pinKey(uid), JSON.stringify(payload))
  markSessionUnlocked(uid)
}

export function verifyPin(uid: string, pin: string): boolean {
  const raw = localStorage.getItem(pinKey(uid))
  if (!raw || !isValidPin(pin)) return false

  try {
    const stored = JSON.parse(raw) as StoredPin
    const hash = hashPin(pin, fromBase64(stored.salt))
    return hash === stored.hash
  } catch {
    return false
  }
}

export function clearPin(uid: string) {
  localStorage.removeItem(pinKey(uid))
  clearSessionUnlock(uid)
}

export { PIN_LENGTH }
