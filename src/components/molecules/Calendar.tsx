import { useState } from 'react'
import { IconButton } from '@/components/atoms/IconButton'
import { Select } from '@/components/atoms/Select'
import { cn } from '@/lib/cn'
import { addDays, fromISO, toISO } from '@/lib/dates'

interface Props {
  from: string
  to?: string
  onSelect: (iso: string) => void
}

const months = Array.from({ length: 12 }, (_, i) => ({ value: i, label: new Date(2000, i).toLocaleDateString('es', { month: 'long' }) }))

export function Calendar({ from, to, onSelect }: Props) {
  const [now] = useState(() => new Date())
  const today = toISO(now)
  const [view, setView] = useState(() => {
    const base = from ? fromISO(from) : now
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const year = view.getFullYear()
  const month = view.getMonth()
  const thisYear = now.getFullYear()
  const years = Array.from({ length: 111 }, (_, i) => thisYear + 10 - i).map((y) => ({ value: y, label: String(y) }))
  // La semana empieza en lunes.
  const start = addDays(view, -((view.getDay() + 6) % 7))
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))

  return (
    <div className="w-80 max-w-full space-y-2">
      <div className="flex items-center gap-1">
        <IconButton icon="prev" label="Mes anterior" onClick={() => setView(new Date(year, month - 1, 1))} />
        <Select aria-label="Mes" className="min-w-0 flex-1 px-1 capitalize" value={month} onChange={(e) => setView(new Date(year, Number(e.target.value), 1))} options={months} />
        <Select aria-label="Año" className="px-1" value={year} onChange={(e) => setView(new Date(Number(e.target.value), month, 1))} options={years} />
        <IconButton icon="next" label="Mes siguiente" onClick={() => setView(new Date(year, month + 1, 1))} />
      </div>
      <div className="grid grid-cols-7 text-center">
        {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((d) => (
          <span key={d} className="py-1 text-xs font-bold text-muted">
            {d}
          </span>
        ))}
        {days.map((day) => {
          const iso = toISO(day)
          const edge = iso === from || iso === to
          const inside = !!to && iso > from && iso < to
          return (
            <button
              key={iso}
              type="button"
              data-date={iso}
              aria-label={day.toLocaleDateString('es', { dateStyle: 'long' })}
              aria-pressed={edge || inside}
              onClick={() => onSelect(iso)}
              className={cn(
                'h-9 rounded-control text-sm',
                edge ? 'bg-primary font-bold text-on-primary' : inside ? 'bg-primary-soft' : 'hover:bg-primary-soft',
                day.getMonth() !== month && !edge && 'text-muted opacity-50',
                iso === today && !edge && 'font-bold text-accent ring-1 ring-accent',
              )}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
