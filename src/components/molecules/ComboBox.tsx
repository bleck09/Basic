import { useId, useState, type KeyboardEvent } from 'react'
import { Input } from '@/components/atoms/Input'
import { cn } from '@/lib/cn'

export interface Option {
  value: string
  label: string
}

interface Props {
  options: Option[]
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  id?: string
  placeholder?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/** Combo con búsqueda, manejable con teclado. */
export function ComboBox({ options, value, onChange, onBlur, placeholder = 'Buscar...', ...field }: Props) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const selected = options.find((o) => o.value === value)
  const matches = options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))

  const show = () => {
    setQuery('')
    setActive(0)
    setOpen(true)
  }

  const choose = (option: Option) => {
    onChange(option.value)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) return show()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i + step + matches.length) % Math.max(matches.length, 1))
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      if (matches[active]) choose(matches[active])
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
  }

  return (
    <div className="relative">
      <Input
        {...field}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && matches[active] ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={open ? query : (selected?.label ?? '')}
        onClick={show}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setOpen(false)
          onBlur?.()
        }}
      />
      {open && (
        <ul id={listId} role="listbox" className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-control border border-border bg-surface py-1 text-sm shadow-lg">
          {matches.map((option, i) => (
            <li
              key={option.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={option.value === value}
              className={cn('cursor-pointer px-3 py-2', i === active && 'bg-primary-soft')}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault()
                choose(option)
              }}
            >
              {option.label}
            </li>
          ))}
          {!matches.length && <li className="px-3 py-2 text-muted">Sin resultados</li>}
        </ul>
      )}
    </div>
  )
}
