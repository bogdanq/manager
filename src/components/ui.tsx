import type {
  ButtonHTMLAttributes,
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { useEscapeKey } from '../hooks/useEscapeKey'

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-ink/80">{children}</label>
  )
}

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Отключает автозаполнение и предложения сохранить пароль */
  noAutofill?: boolean
}

const noAutofillAttrs = {
  autoComplete: 'off',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
  'data-1p-ignore': true,
  'data-lpignore': 'true',
  'data-bwignore': 'true',
  'data-form-type': 'other',
} as const

export function TextInput({ noAutofill, className = '', type, style, ...props }: TextInputProps) {
  const masked = noAutofill && type === 'password'
  const resolvedType = masked ? 'text' : type

  return (
    <input
      {...props}
      {...(noAutofill ? noAutofillAttrs : {})}
      type={resolvedType}
      style={
        masked
          ? ({ ...style, WebkitTextSecurity: 'disc' } as CSSProperties)
          : style
      }
      className={[
        'w-full rounded-xl border border-fog bg-white/90 px-3.5 py-2.5 text-base text-ink outline-none transition',
        'placeholder:text-ink/35 focus:border-teal focus:ring-4 focus:ring-teal/15',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      ].join(' ')}
    />
  )
}

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  noAutofill?: boolean
}

export function TextArea({ noAutofill, className = '', ...props }: TextAreaProps) {
  return (
    <textarea
      {...props}
      {...(noAutofill ? noAutofillAttrs : {})}
      className={[
        'w-full resize-none rounded-xl border border-fog bg-white/90 px-3.5 py-2.5 text-base text-ink outline-none transition',
        'placeholder:text-ink/35 focus:border-teal focus:ring-4 focus:ring-teal/15',
        className,
      ].join(' ')}
    />
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
}

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      'bg-teal text-white shadow-sm shadow-teal/25 hover:bg-mist hover:text-ink disabled:bg-teal/50 disabled:text-white/70',
    secondary:
      'bg-white text-ink/70 border border-fog hover:bg-mist hover:text-ink disabled:opacity-50',
    ghost: 'bg-transparent text-ink/70 hover:bg-mist hover:text-ink',
    danger:
      'bg-danger-soft text-danger hover:bg-mist hover:text-ink disabled:opacity-50',
  }

  return (
    <button
      {...props}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition',
        'disabled:cursor-not-allowed',
        variants[variant],
        className,
      ].join(' ')}
    />
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>

export function Select({ className = '', children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        {...props}
        className={[
          'w-full appearance-none rounded-xl border border-fog bg-white/90 py-2.5 pl-3.5 pr-10',
          'text-base text-ink outline-none transition',
          'focus:border-teal focus:ring-4 focus:ring-teal/15',
          className,
        ].join(' ')}
      >
        {children}
      </select>
      <span
        className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-ink/35"
        aria-hidden
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </div>
  )
}

export function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  useEscapeKey(onClose)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/60 bg-mist p-5 shadow-2xl shadow-ink/20 sm:max-w-md sm:rounded-3xl sm:p-6 animate-sheet-up"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-ink/45 transition hover:bg-mist hover:text-ink"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
