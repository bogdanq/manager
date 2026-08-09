import { useCallback, useEffect, useState } from 'react'
import {
  clearSessionUnlock,
  hasStoredPin,
  isSessionUnlocked,
  markSessionUnlocked,
  savePin,
  verifyPin,
} from '../lib/pin'

const IDLE_MS = 2 * 60 * 1000

export type PinGateMode = 'setup' | 'confirm' | 'unlock' | 'open'

export function usePinLock(uid: string | undefined) {
  const [mode, setMode] = useState<PinGateMode>('unlock')
  const [setupDraft, setSetupDraft] = useState('')
  const [ready, setReady] = useState(false)

  const syncFromStorage = useCallback(() => {
    if (!uid) {
      setMode('unlock')
      setReady(true)
      return
    }

    if (!hasStoredPin(uid)) {
      setSetupDraft('')
      setMode('setup')
      setReady(true)
      return
    }

    if (isSessionUnlocked(uid)) {
      setMode('open')
    } else {
      setMode('unlock')
    }
    setReady(true)
  }, [uid])

  useEffect(() => {
    syncFromStorage()
  }, [syncFromStorage])

  const lock = useCallback(() => {
    if (!uid) return
    clearSessionUnlock(uid)
    setMode('unlock')
  }, [uid])

  useEffect(() => {
    if (!uid || mode !== 'open') return

    let timer: number | null = null

    const bump = () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(lock, IDLE_MS)
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        lock()
      } else {
        bump()
      }
    }

    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
    ]

    events.forEach((event) => window.addEventListener(event, bump, { passive: true }))
    document.addEventListener('visibilitychange', onVisibility)
    bump()

    return () => {
      if (timer) window.clearTimeout(timer)
      events.forEach((event) => window.removeEventListener(event, bump))
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [uid, mode, lock])

  function submitSetupPin(pin: string) {
    setSetupDraft(pin)
    setMode('confirm')
  }

  function submitConfirmPin(pin: string): string | null {
    if (!uid) return 'Нет пользователя'
    if (pin !== setupDraft) {
      setSetupDraft('')
      setMode('setup')
      return 'Коды не совпали. Придумайте заново'
    }
    savePin(uid, pin)
    setSetupDraft('')
    setMode('open')
    return null
  }

  function submitUnlockPin(pin: string): string | null {
    if (!uid) return 'Нет пользователя'
    if (!verifyPin(uid, pin)) {
      return 'Неверный код'
    }
    markSessionUnlocked(uid)
    setMode('open')
    return null
  }

  return {
    ready,
    mode,
    locked: mode !== 'open',
    lock,
    submitSetupPin,
    submitConfirmPin,
    submitUnlockPin,
  }
}
