import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

interface Props<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; icon?: IconName }[]
  className?: string
  /** En pantallas medianas muestra solo los iconos. */
  compact?: boolean
}

/** Grupo de opciones tipo pestañas. */
export function Segmented<T extends string>({ label, value, onChange, options, className, compact }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1 rounded-3xl border border-border bg-bg p-1', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          title={option.label}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition',
            value === option.value ? 'bg-primary text-on-primary shadow-sm' : 'text-muted hover:text-text',
          )}
        >
          {option.icon && <Icon name={option.icon} />}
          <span className={compact ? 'sr-only 2xl:not-sr-only' : undefined}>{option.label}</span>
        </button>
      ))}
    </div>
  )
}
