import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/lib/cn'
import { addDays, shortDate, toISO } from '@/lib/dates'
import { Calendar } from './Calendar'

/** Botón con desplegable de calendario; se cierra con clic fuera o Escape. */
interface PopoverProps {
  text: string
  empty: boolean
  children: (close: () => void) => ReactNode
  /** Si recibe id, se comporta como campo dentro de <FormField>. */
  field?: { id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string; className?: string }
}

function DatePopover({ text, empty, children, field }: PopoverProps) {
  const [open, setOpen] = useState(false)
  const [inModal, setInModal] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  return (
    <div
      ref={root}
      className={cn('relative', field?.id ? 'w-full' : 'w-fit')}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
      }}
    >
      <button
        {...field}
        type="button"
        aria-haspopup="dialog"
        data-empty={empty || undefined}
        aria-expanded={open}
        onClick={() => {
          setInModal(!!root.current?.closest('dialog'))
          setOpen(!open)
        }}
        className={cn(
          'flex items-center gap-2 border bg-surface px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-primary aria-invalid:border-danger',
          field?.id ? 'w-full rounded-control' : 'rounded-full font-semibold',
          open ? 'border-primary' : 'border-border',
          field?.className,
        )}
      >
        <Icon name="calendar" className={cn('size-4 shrink-0 text-primary', field?.id && 'order-last ml-auto')} />
        <span className={cn('min-h-5', empty && 'text-muted')}>{text}</span>
      </button>
      {open &&
        (inModal ? (
          // En una ventana el desplegable se cortaría: el calendario va centrado, por encima de todo.
          <div
            popover="manual"
            ref={(node) => {
              if (node?.showPopover && !node.matches(':popover-open')) node.showPopover()
            }}
            onClick={(e) => e.target === e.currentTarget && setOpen(false)}
            className="fixed inset-0 m-0 flex size-full max-h-none max-w-none items-center justify-center border-0 bg-overlay p-4 text-text"
          >
            <div className="max-w-full rounded-card bg-surface p-3 shadow-2xl">{children(() => setOpen(false))}</div>
          </div>
        ) : (
          <div className="absolute left-0 z-30 mt-2 rounded-card border border-border bg-surface p-3 shadow-xl">{children(() => setOpen(false))}</div>
        ))}
    </div>
  )
}

type DatePickerProps = NonNullable<PopoverProps['field']> & {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function DatePicker({ value, onChange, placeholder = 'Fecha', ...field }: DatePickerProps) {
  return (
    <DatePopover text={value ? shortDate(value) : placeholder} empty={!value} field={field}>
      {(close) => (
        <Calendar
          from={value}
          onSelect={(iso) => {
            onChange(iso)
            close()
          }}
        />
      )}
    </DatePopover>
  )
}

export interface DateRange {
  from: string
  to: string
}

const presets: { label: string; range: () => DateRange }[] = [
  { label: 'Hoy', range: () => ({ from: toISO(new Date()), to: toISO(new Date()) }) },
  { label: '7 días', range: () => ({ from: toISO(addDays(new Date(), -6)), to: toISO(new Date()) }) },
  { label: 'Mes', range: () => ({ from: toISO(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), to: toISO(new Date()) }) },
  { label: 'Todo', range: () => ({ from: '', to: '' }) },
]

/** Desde / hasta: se eligen las fechas y recién con "Ver" se busca. */
export function DateRangePicker({ value, onChange }: { value: DateRange; onChange: (value: DateRange) => void }) {
  const { from, to } = value
  const text = !from ? 'Desde – Hasta' : !to || to === from ? shortDate(from) : `${shortDate(from)} – ${shortDate(to)}`

  return (
    <DatePopover text={text} empty={!from}>
      {(close) => (
        <RangeMenu
          value={value}
          onApply={(range) => {
            onChange(range)
            close()
          }}
        />
      )}
    </DatePopover>
  )
}

/** Se vuelve a crear cada vez que se abre, así parte de lo que ya estaba elegido. */
function RangeMenu({ value, onApply }: { value: DateRange; onApply: (value: DateRange) => void }) {
  const [{ from, to }, setDraft] = useState(value)

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {presets.map((p) => (
          <button key={p.label} type="button" className="flex-1 rounded-full bg-bg px-2 py-1 text-xs font-bold hover:bg-primary-soft" onClick={() => onApply(p.range())}>
            {p.label}
          </button>
        ))}
      </div>
      <Calendar
        from={from}
        to={to}
        onSelect={(iso) => {
          if (!from || to) return setDraft({ from: iso, to: '' })
          setDraft(iso < from ? { from: iso, to: from } : { from, to: iso })
        }}
      />
      <Button className="w-full" disabled={!from} onClick={() => onApply({ from, to: to || from })}>
        {!from || !to || to === from ? 'Ver este día' : 'Ver estas fechas'}
      </Button>
    </div>
  )
}
