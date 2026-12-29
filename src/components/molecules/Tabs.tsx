import type { KeyboardEvent } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Tab<T extends string = string> {
  value: T
  label: string
  icon: IconName
  /** Dato pequeño bajo el nombre (un total, por ejemplo). */
  note?: string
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
    ;(event.currentTarget.children[next] as HTMLElement).focus()
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={move} className="flex overflow-x-auto px-1 sm:px-3">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          tabIndex={value === tab.value ? 0 : -1}
          onClick={() => onChange(tab.value)}
          className={cn(
            'flex shrink-0 items-center justify-center gap-2 border-b-3 px-4 py-3 text-sm font-bold transition max-sm:min-w-16 max-sm:flex-1 max-sm:px-1 max-sm:py-2 max-sm:text-xs',
            !compact && 'max-sm:flex-col max-sm:gap-1',
            value === tab.value ? 'border-primary bg-primary-soft/40 text-primary' : 'border-transparent text-muted hover:text-text',
          )}
        >
          <Icon name={tab.icon} />
          <span className="flex flex-col items-center leading-tight whitespace-nowrap">
            {tab.label}
            {tab.note && <span className="text-xs font-semibold opacity-80">{tab.note}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}
