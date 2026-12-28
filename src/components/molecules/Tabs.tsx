import type { KeyboardEvent } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Tab<T extends string = string> {
  value: T
  label: string
  icon: IconName
}

interface Props<T extends string> {
  label: string
  tabs: Tab<T>[]
  value: T
  onChange: (value: T) => void
}

/** Pestañas globales. En celular el icono va sobre el texto. */
export function Tabs<T extends string>({ label, tabs, value, onChange }: Props<T>) {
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
            'flex shrink-0 items-center gap-2 border-b-3 px-4 py-3 text-sm font-bold transition max-sm:min-w-16 max-sm:flex-1 max-sm:flex-col max-sm:gap-1 max-sm:px-1 max-sm:py-2 max-sm:text-xs',
            value === tab.value ? 'border-primary bg-primary-soft/40 text-primary' : 'border-transparent text-muted hover:text-text',
          )}
        >
          <Icon name={tab.icon} />
          {tab.label}
        </button>
      ))}
    </div>
  )
}
