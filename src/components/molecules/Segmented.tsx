import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

interface Props<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; icon?: IconName; count?: number }[]
  className?: string
  /** En pantallas medianas muestra solo los iconos. */
  compact?: boolean
  /** En celular: columnas iguales con el icono sobre el texto. */
  stacked?: boolean
}

/** Grupo de opciones tipo pestañas. */
export function Segmented<T extends string>({ label, value, onChange, options, className, compact, stacked }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-1 rounded-3xl border border-border bg-bg p-1', stacked ? 'max-md:flex-nowrap max-md:bg-surface' : 'max-sm:flex-nowrap max-sm:rounded-2xl', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          title={option.label}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold transition',
            // En celular las pestañas van en una sola fila, con el total encima.
            !stacked && 'max-sm:min-w-0 max-sm:flex-1 max-sm:justify-center max-sm:px-1 max-sm:text-xs',
            option.count !== undefined && 'max-sm:flex-col max-sm:gap-0 max-sm:rounded-xl',
            stacked && 'max-md:flex-1 max-md:flex-col max-md:gap-1 max-md:rounded-2xl max-md:py-2 max-md:text-xs',
            value === option.value ? 'bg-primary text-on-primary shadow-sm' : 'text-muted hover:text-text',
          )}
        >
          {option.icon && <Icon name={option.icon} />}
          <span className={cn('max-w-full truncate', compact && 'sr-only 2xl:not-sr-only')}>{option.label}</span>
          {option.count !== undefined && (
            <span className="max-sm:order-first max-sm:text-base max-sm:font-bold">
              <span className="max-sm:hidden">(</span>
              {option.count}
              <span className="max-sm:hidden">)</span>
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
