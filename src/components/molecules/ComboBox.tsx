import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'

export interface Option {
  value: string
  label: string
  /** Segunda línea, p. ej. "ORG-BOL-01 · Bolivia". */
  description?: string
  /** Cuadro de la izquierda: texto corto (BO) o un icono. */
  badge?: string
  icon?: IconName
}

// Una sola opción, o varias con "multiple".
type Selection =
  | { multiple?: false; value: string; onChange: (value: string) => void }
  | { multiple: true; value: string[]; onChange: (value: string[]) => void }

type Props = Selection & {
  options: Option[]
  onBlur?: () => void
  /** pill: para filtros. field: para formularios. */
  variant?: 'pill' | 'field'
  /** Icono del botón (solo pill). */
  icon?: IconName
  placeholder?: string
  searchPlaceholder?: string
  id?: string
  className?: string
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/** Combo global con buscador dentro del desplegable. */
export function ComboBox({
  options,
  multiple,
  value,
  onChange,
  onBlur,
  variant = 'field',
  icon,
  placeholder = 'Seleccionar...',
  searchPlaceholder = 'Buscar...',
  className,
  ...field
}: Props) {
  const listId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const chosen: string[] = multiple ? value : [value]
  const picked = options.filter((o) => chosen.includes(o.value))
  const summary = picked.length > 2 ? `${picked.length} seleccionados` : picked.map((o) => o.label).join(', ')
  const needle = query.toLowerCase()
  const matches = options.filter((o) => `${o.label} ${o.description ?? ''} ${o.badge ?? ''}`.toLowerCase().includes(needle))

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  // Dentro de una ventana con desplazamiento, deja el desplegable a la vista.
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: 'nearest' })
  }, [open])

  const toggle = () => {
    setQuery('')
    setActive(Math.max(options.findIndex((o) => chosen.includes(o.value)), 0))
    setOpen(!open)
  }

  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }

  const choose = (option: Option) => {
    if (multiple) {
      // Marca o desmarca y deja el desplegable abierto.
      onChange(value.includes(option.value) ? value.filter((v) => v !== option.value) : [...value, option.value])
      return
    }
    onChange(option.value)
    close()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + matches.length) % Math.max(matches.length, 1))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (matches[active]) choose(matches[active])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }

  return (
    <div
      className={cn('relative', variant === 'field' && 'w-full')}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return
        setOpen(false)
        onBlur?.()
      }}
    >
      <button
        {...field}
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        data-empty={!picked.length || undefined}
        aria-expanded={open}
        onClick={toggle}
        className={cn(
          'flex items-center gap-2 border bg-surface px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary aria-invalid:border-danger',
          variant === 'pill' ? 'rounded-full font-semibold' : 'w-full rounded-control',
          open ? 'border-primary' : 'border-border',
          className,
        )}
      >
        {icon && <Icon name={icon} className="size-4 shrink-0 text-primary" />}
        <span className={cn('min-h-5 max-w-52 truncate', !picked.length && 'text-muted')}>{summary || placeholder}</span>
        <Icon name="chevron" className={cn('ml-auto size-4 shrink-0 text-primary transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          ref={panel}
          className={cn('absolute left-0 z-20 mt-2 rounded-card border border-border bg-surface p-2 shadow-xl', variant === 'pill' ? 'w-80 max-w-[80vw] max-sm:w-full' : 'w-full')}
          // Evita que un clic dentro (lista o barra de desplazamiento) quite el foco al buscador.
          onMouseDown={(e) => !(e.target instanceof HTMLInputElement) && e.preventDefault()}
        >
          <div className="relative">
            <Icon name="search" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-primary" />
            <input
              autoFocus
              role="combobox"
              aria-label={searchPlaceholder}
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={matches[active] ? `${listId}-${active}` : undefined}
              autoComplete="off"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
              className="w-full rounded-control border border-border bg-bg py-2 pr-3 pl-9 text-sm focus:outline-2 focus:outline-primary"
            />
          </div>
          <ul ref={list} id={listId} role="listbox" aria-multiselectable={multiple} className="mt-2 max-h-60 overflow-y-auto">
            {matches.map((option, i) => (
              <li
                key={option.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={chosen.includes(option.value)}
                title={option.label}
                className={cn('flex cursor-pointer items-center gap-3 rounded-control px-2 py-2', (i === active || chosen.includes(option.value)) && 'bg-primary-soft')}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(option)}
              >
                {(option.badge || option.icon) && (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-bg text-xs font-bold">
                    {option.icon ? <Icon name={option.icon} /> : option.badge}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{option.label}</span>
                  {option.description && <span className="block truncate text-xs text-muted">{option.description}</span>}
                </span>
                {chosen.includes(option.value) && <Icon name="check" className="size-4 shrink-0 text-primary" />}
              </li>
            ))}
            {!matches.length && <li className="px-3 py-2 text-sm text-muted">Sin resultados</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
