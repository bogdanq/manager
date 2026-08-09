import { useEffect, useState } from 'react'
import { PIN_LENGTH } from '../lib/pin'
import type { PinGateMode } from '../hooks/usePinLock'

type Props = {
  mode: Exclude<PinGateMode, 'open'>
  error: string | null
  busy?: boolean
  onSubmit: (pin: string) => void
  onClearError: () => void
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const

const titles: Record<Exclude<PinGateMode, 'open'>, { title: string; subtitle: string }> = {
  setup: {
    title: 'Придумайте код',
    subtitle: 'Быстрый код из 6 цифр для входа в сейф',
  },
  confirm: {
    title: 'Повторите код',
    subtitle: 'Введите тот же код ещё раз',
  },
  unlock: {
    title: 'Введите код',
    subtitle: 'Сейф заблокирован',
  },
}

export function PinPad({ mode, error, busy = false, onSubmit, onClearError }: Props) {
  const [pin, setPin] = useState('')
  const [shake, setShake] = useState(false)
  const copy = titles[mode]

  useEffect(() => {
    if (!busy) setPin('')
  }, [mode, busy])

  useEffect(() => {
    if (!error) return
    setShake(true)
    setPin('')
    const timer = window.setTimeout(() => setShake(false), 420)
    return () => window.clearTimeout(timer)
  }, [error])

  function pushDigit(digit: string) {
    if (busy || pin.length >= PIN_LENGTH) return
    onClearError()
    const next = pin + digit
    setPin(next)
    if (next.length === PIN_LENGTH) {
      window.setTimeout(() => onSubmit(next), 80)
    }
  }

  function removeDigit() {
    if (busy) return
    onClearError()
    setPin((value) => value.slice(0, -1))
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-sm flex-col items-center justify-center px-6 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="mb-8 text-center animate-fade-in">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal text-white shadow-lg shadow-teal/30">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M7 11V8a5 5 0 0 1 10 0v3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <rect
              x="5"
              y="11"
              width="14"
              height="10"
              rx="2.5"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{copy.title}</h1>
        <p className="mt-2 text-sm text-ink/55">{copy.subtitle}</p>
      </div>

      <div
        className={[
          'mb-3 flex items-center justify-center gap-3',
          shake ? 'animate-pin-shake' : '',
        ].join(' ')}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, index) => (
          <span
            key={index}
            className={[
              'h-3.5 w-3.5 rounded-full border-2 transition',
              index < pin.length || busy
                ? 'border-teal bg-teal'
                : 'border-ink/20 bg-transparent',
            ].join(' ')}
          />
        ))}
      </div>

      <p className="mb-8 min-h-5 text-sm text-danger">
        {busy ? 'Проверяем код…' : (error ?? '')}
      </p>

      <div className="grid w-full max-w-[280px] grid-cols-3 gap-3">
        {KEYS.map((key, index) => {
          if (key === '') {
            return <span key={`empty-${index}`} />
          }

          if (key === 'del') {
            return (
              <button
                key="del"
                type="button"
                onClick={removeDigit}
                disabled={busy}
                className="flex h-[72px] items-center justify-center rounded-full text-ink/70 transition active:bg-fog disabled:opacity-40"
                aria-label="Удалить"
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M9.5 7H19a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9.5L5 12l4.5-5Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m12 10 4 4m0-4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => pushDigit(key)}
              disabled={busy}
              className="flex h-[72px] items-center justify-center rounded-full bg-white/80 text-2xl font-semibold text-ink shadow-sm shadow-ink/5 transition active:scale-95 active:bg-fog disabled:opacity-40"
            >
              {key}
            </button>
          )
        })}
      </div>
    </div>
  )
}
