import type { PasswordEntry, VaultBackup } from '../types'

export function buildBackup(entries: PasswordEntry[]): VaultBackup {
  return {
    version: 1,
    exportedAt: Date.now(),
    entries: entries.map(({ id, ...rest }) => ({ id, ...rest })),
  }
}

export function downloadBackup(entries: PasswordEntry[]) {
  const backup = buildBackup(entries)
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `vault-backup-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function parseBackupFile(file: File): Promise<VaultBackup> {
  const text = await file.text()
  const data = JSON.parse(text) as VaultBackup

  if (data.version !== 1 || !Array.isArray(data.entries)) {
    throw new Error('Неверный формат файла')
  }

  for (const entry of data.entries) {
    if (!entry.serviceName || !entry.ciphertext || !entry.salt || !entry.iv) {
      throw new Error('В файле есть повреждённые записи')
    }
  }

  return data
}
