import { cn } from '@/lib/cn'

interface Props {
  value: string
  onChange: (value: string) => void
  length?: number
}

/** Código en casillas. Es un solo campo, así se puede pegar el código completo. */
export function CodeInput({ value, onChange, length = 6 }: Props) {
  return (
    <label className="relative block">
      <span className="sr-only">Código de {length} números</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, length))}
        inputMode="numeric"
        autoComplete="one-time-code"
        className="peer absolute inset-0 w-full cursor-text opacity-0"
      />
      <span aria-hidden className="grid auto-cols-fr grid-flow-col gap-2 peer-focus:[&>[data-next]]:border-primary peer-focus:[&>[data-next]]:ring-4 peer-focus:[&>[data-next]]:ring-primary-soft">
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            data-next={i === Math.min(value.length, length - 1) || undefined}
            className={cn('flex h-14 items-center justify-center rounded-control border-2 text-2xl font-bold', value[i] ? 'border-primary bg-primary-soft text-primary' : 'border-border')}
          >
            {value[i]}
          </span>
        ))}
      </span>
    </label>
  )
}
