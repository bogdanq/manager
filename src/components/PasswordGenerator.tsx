import { useState } from 'react'
import { generatePassword, type GeneratorOptions } from '../lib/generator'
import { Button } from './ui'

type Props = {
  onUse: (password: string) => void
}

export function PasswordGenerator({ onUse }: Props) {
  const [options, setOptions] = useState<GeneratorOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  })
  const [preview, setPreview] = useState(() => generatePassword(options))

  function regenerate(next = options) {
    setPreview(generatePassword(next))
  }

  function patch(partial: Partial<GeneratorOptions>) {
    const next = { ...options, ...partial }
    setOptions(next)
    regenerate(next)
  }

  return (
    <div className="rounded-2xl border border-fog bg-white/70 p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-ink/45">
          Генератор
        </p>
        <button
          type="button"
          className="rounded-lg px-2 py-1 text-xs font-semibold text-ink/70 transition hover:bg-mist hover:text-ink"
          onClick={() => regenerate()}
        >
          Обновить
        </button>
      </div>

      <p className="mb-3 break-all rounded-xl bg-mist px-3 py-2 font-mono text-sm text-ink">
        {preview}
      </p>

      <label className="mb-3 block text-xs text-ink/60">
        Длина: {options.length}
        <input
          type="range"
          min={8}
          max={64}
          value={options.length}
          onChange={(e) => patch({ length: Number(e.target.value) })}
          className="mt-1 w-full accent-teal"
        />
      </label>

      <div className="mb-3 grid grid-cols-2 gap-2 text-xs text-ink/70">
        {(
          [
            ['uppercase', 'A–Z'],
            ['lowercase', 'a–z'],
            ['numbers', '0–9'],
            ['symbols', '!@#'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={options[key]}
              onChange={(e) => patch({ [key]: e.target.checked })}
              className="accent-teal"
            />
            {label}
          </label>
        ))}
      </div>

      <Button type="button" variant="secondary" className="w-full" onClick={() => onUse(preview)}>
        Подставить пароль
      </Button>
    </div>
  )
}
