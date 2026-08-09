export const CATEGORIES = [
  'Личное',
  'Работа',
  'Финансы',
  'Соцсети',
  'Другое',
] as const

export type Category = (typeof CATEGORIES)[number] | ''

export type SortMode = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc'

export type PasswordEntry = {
  id: string
  serviceName: string
  note: string
  hint: string
  ciphertext: string
  salt: string
  iv: string
  createdAt: number
  updatedAt: number
  favorite?: boolean
  category?: string
}

export type PasswordEntryInput = {
  serviceName: string
  password: string
  note: string
  hint: string
  passphrase: string
  favorite?: boolean
  category?: string
}

export type PasswordEntryUpdate = {
  serviceName: string
  note: string
  hint: string
  favorite: boolean
  category: string
  /** Если задан — пароль перешифровывается */
  newPassword?: string
  passphrase: string
}

export type CopyHistoryItem = {
  id: string
  entryId: string
  serviceName: string
  at: number
}

export type VaultBackup = {
  version: 1
  exportedAt: number
  entries: Array<Omit<PasswordEntry, 'id'> & { id?: string }>
}
