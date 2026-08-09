import { gcm } from '@noble/ciphers/aes.js'
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { utf8ToBytes } from '@noble/hashes/utils.js'

const textDecoder = new TextDecoder()

const PBKDF2_ITERATIONS = 210_000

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

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  crypto.getRandomValues(bytes)
  return bytes
}

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<Uint8Array> {
  return pbkdf2Async(sha256, utf8ToBytes(passphrase), salt, {
    c: PBKDF2_ITERATIONS,
    dkLen: 32,
    asyncTick: 16,
  })
}

export type EncryptedPayload = {
  ciphertext: string
  salt: string
  iv: string
}

export async function encryptSecret(
  secret: string,
  passphrase: string,
): Promise<EncryptedPayload> {
  const salt = randomBytes(16)
  const iv = randomBytes(12)
  const key = await deriveKey(passphrase, salt)
  const cipher = gcm(key, iv)
  const ciphertext = cipher.encrypt(utf8ToBytes(secret))

  return {
    ciphertext: toBase64(ciphertext),
    salt: toBase64(salt),
    iv: toBase64(iv),
  }
}

export async function decryptSecret(
  payload: EncryptedPayload,
  passphrase: string,
): Promise<string> {
  try {
    const salt = fromBase64(payload.salt)
    const iv = fromBase64(payload.iv)
    const key = await deriveKey(passphrase, salt)
    const cipher = gcm(key, iv)
    const plaintext = cipher.decrypt(fromBase64(payload.ciphertext))
    return textDecoder.decode(plaintext)
  } catch {
    throw new Error('Неверная ключевая фраза')
  }
}
