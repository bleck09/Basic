import type { KeyboardEvent } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Tab<T extends string = string> {
  value: T
  label: string
  icon: IconName
  /** Dato pequeño bajo el nombre (un total, por ejemplo). */
  note?: string
  /** Cuántos hay; va al lado del nombre. */
  count?: number
  /** Con esto la pestaña trae su ✕. */
  onClose?: () => void
}

interface Props<T extends string> {
  label: string
  tabs: Tab<T>[]
  value: T
  onChange: (value: T) => void
  /** En celular también van en una sola línea, para ocupar menos. */
  compact?: boolean
}

/** Pestañas globales. En celular el icono va sobre el texto. */
export function Tabs<T extends string>({ label, tabs, value, onChange, compact }: Props<T>) {
  // Con el teclado se cambia de pestaña usando las flechas.
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = (tabs.findIndex((t) => t.value === value) + step + tabs.length) % tabs.length
    onChange(tabs[next].value)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[next].focus()
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={move} className="flex overflow-x-auto px-1 sm:px-3">
      {tabs.map((tab) => (
        <div key={tab.value} role="presentation" className={cn('flex shrink-0 items-stretch border-b-3 max-sm:flex-1', value === tab.value ? 'border-primary bg-primary-soft/40' : 'border-transparent')}>
        <button
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          tabIndex={value === tab.value ? 0 : -1}
          onClick={() => onChange(tab.value)}
          className={cn(
            'flex shrink-0 items-center justify-center gap-2 px-4 py-3 text-sm font-bold transition max-sm:min-w-16 max-sm:flex-1 max-sm:px-1 max-sm:py-2 max-sm:text-xs',
            tab.onClose && 'pr-1',
            !compact && 'max-sm:flex-col max-sm:gap-1',
            value === tab.value ? 'text-primary' : 'text-muted hover:text-text',
          )}
        >
          {/* Con conteo, en celular sobra el icono: manda el número. */}
          <Icon name={tab.icon} className={tab.count !== undefined ? 'size-4 max-sm:hidden' : undefined} />
          <span className="flex flex-col items-center leading-tight whitespace-nowrap">
            <span className="flex items-center gap-1.5 max-sm:flex-col-reverse max-sm:gap-0.5">
              {tab.label}
              {tab.count !== undefined && (
                <span className={cn('min-w-5 rounded-full px-1.5 text-center text-xs max-sm:bg-transparent! max-sm:px-0 max-sm:text-lg max-sm:leading-tight max-sm:text-inherit!', value === tab.value ? 'bg-primary text-on-primary' : 'bg-bg text-muted')}>{tab.count}</span>
              )}
            </span>
            {tab.note && <span className="text-xs font-semibold opacity-80">{tab.note}</span>}
          </span>
        </button>
        {tab.onClose && (
          <button type="button" aria-label={`Cerrar ${tab.label}`} onClick={tab.onClose} className="self-center rounded-full p-1.5 text-muted hover:bg-danger/10 hover:text-danger">
            <Icon name="close" className="size-3.5" />
          </button>
        )}
        </div>
      ))}
    </div>
  )
}
