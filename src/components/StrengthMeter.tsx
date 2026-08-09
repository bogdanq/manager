import { passphraseStrength } from '../lib/strength'

export function StrengthMeter({ value }: { value: string }) {
  const strength = passphraseStrength(value)

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className={[
              'h-1.5 flex-1 rounded-full transition',
              index < strength.score ? strength.color : 'bg-ink/10',
            ].join(' ')}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-ink/50">{strength.label}</p>
    </div>
  )
}
