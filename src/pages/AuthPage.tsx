import { useState, type FormEvent } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Button, FieldLabel, TextInput } from '../components/ui'

type Mode = 'login' | 'register'

function mapAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Некорректный email'
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Неверный email или пароль'
    case 'auth/email-already-in-use':
      return 'Этот email уже зарегистрирован'
    case 'auth/weak-password':
      return 'Пароль слишком короткий (минимум 6 символов)'
    case 'auth/too-many-requests':
      return 'Слишком много попыток. Попробуйте позже'
    default:
      return 'Не удалось выполнить вход'
  }
}

export function AuthPage() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (mode === 'register' && password !== confirm) {
      setError('Пароли не совпадают')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        await register(email, password)
      }
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code: string }).code)
          : ''
      setError(mapAuthError(code))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-4 py-10">
      <div className="mb-8 animate-fade-in">
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal text-white shadow-lg shadow-teal/30">
          <LockIcon />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Vault</h1>
        <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink/60">
          Личный сейф паролей. Данные шифруются ключевой фразой — она известна только вам.
        </p>
      </div>

      <div className="animate-slide-up rounded-3xl border border-white/70 bg-white/75 p-5 shadow-xl shadow-ink/5 backdrop-blur-sm sm:p-7">
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-fog/70 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={[
              'rounded-xl px-3 py-2 text-sm font-semibold transition',
              mode === 'login'
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink/50 hover:bg-mist hover:text-ink',
            ].join(' ')}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
            }}
            className={[
              'rounded-xl px-3 py-2 text-sm font-semibold transition',
              mode === 'register'
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink/50 hover:bg-mist hover:text-ink',
            ].join(' ')}
          >
            Регистрация
          </button>
        </div>

        <form
          className="space-y-4"
          onSubmit={onSubmit}
          autoComplete={mode === 'login' ? 'on' : 'off'}
        >
          <div>
            <FieldLabel>Email</FieldLabel>
            <TextInput
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              {...(mode === 'login'
                ? { autoComplete: 'email', name: 'email' }
                : { noAutofill: true, name: 'reg-email' })}
            />
          </div>

          <div>
            <FieldLabel>Пароль аккаунта</FieldLabel>
            <TextInput
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              {...(mode === 'login'
                ? { autoComplete: 'current-password', name: 'password' }
                : { noAutofill: true, name: 'reg-password' })}
            />
          </div>

          {mode === 'register' && (
            <div className="animate-fade-in">
              <FieldLabel>Повторите пароль</FieldLabel>
              <TextInput
                type="password"
                noAutofill
                name="reg-password-confirm"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger animate-fade-in">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting
              ? 'Подождите…'
              : mode === 'login'
                ? 'Войти'
                : 'Создать аккаунт'}
          </Button>
        </form>
      </div>
    </div>
  )
}

function LockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 11V8a5 5 0 0 1 10 0v3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="5" y="11" width="14" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="16" r="1.2" fill="currentColor" />
    </svg>
  )
}
