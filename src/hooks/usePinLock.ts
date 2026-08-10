import { useCallback, useEffect, useState } from 'react'
import {
  clearSessionUnlock,
  hasStoredPin,
  isSessionUnlocked,
  markSessionUnlocked,
  savePin,
  verifyPin,
} from '../lib/pin'

const IDLE_MS = 10 * 1000

export type PinGateMode = 'setup' | 'confirm' | 'unlock' | 'open'

export function usePinLock(uid: string | undefined) {
  const [mode, setMode] = useState<PinGateMode>('open')
  const [setupDraft, setSetupDraft] = useState('')
  const [ready, setReady] = useState(false)
  const [lockTick, setLockTick] = useState(0)
  const [pinEnabled, setPinEnabled] = useState(false)

  const syncFromStorage = useCallback(() => {
    try {
      if (!uid) {
        setPinEnabled(false)
        setMode('open')
        return
      }

      const enabled = hasStoredPin(uid)
      setPinEnabled(enabled)

      if (!enabled) {
        setSetupDraft('')
        setMode('open')
        return
      }

      setMode(isSessionUnlocked(uid) ? 'open' : 'unlock')
    } catch {
      setPinEnabled(false)
      setMode('open')
    } finally {
      setReady(true)
    }
  }, [uid])

  useEffect(() => {
    syncFromStorage()
  }, [syncFromStorage])

  const lock = useCallback(() => {
    if (!uid) return
    clearSessionUnlock(uid)
    setLockTick((value) => value + 1)
    if (hasStoredPin(uid)) {
      setMode('unlock')
    }
  }, [uid])

  useEffect(() => {
    if (!uid || mode !== 'open') return

    let timer: number | null = null

    const bump = () => {
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(lock, IDLE_MS)
    }

    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
    ]

    events.forEach((event) => window.addEventListener(event, bump, { passive: true }))
    bump()

    return () => {
      if (timer) window.clearTimeout(timer)
      events.forEach((event) => window.removeEventListener(event, bump))
    }
  }, [uid, mode, lock])

  function startPinSetup() {
    setSetupDraft('')
    setMode('setup')
  }

  function skipPinSetup() {
    setSetupDraft('')
    setMode('open')
  }

  function submitSetupPin(pin: string) {
    setSetupDraft(pin)
    setMode('confirm')
  }

  async function submitConfirmPin(pin: string): Promise<string | null> {
    if (!uid) return 'Нет пользователя'
    if (pin !== setupDraft) {
      setSetupDraft('')
      setMode('setup')
      return 'Коды не совпали. Придумайте заново'
    }
    try {
      await savePin(uid, pin)
      setSetupDraft('')
      setPinEnabled(true)
      setMode('open')
      return null
    } catch (err) {
      setSetupDraft('')
      setMode('setup')
      return err instanceof Error ? err.message : 'Не удалось сохранить код'
    }
  }

  async function submitUnlockPin(pin: string): Promise<string | null> {
    if (!uid) return 'Нет пользователя'
    const ok = await verifyPin(uid, pin)
    if (!ok) {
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
    lockTick,
    pinEnabled,
    lock,
    startPinSetup,
    skipPinSetup,
    submitSetupPin,
    submitConfirmPin,
    submitUnlockPin,
  }
}
