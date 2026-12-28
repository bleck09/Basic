import { useState } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  data: { label: string; value: number }[]
  title: string
}

// Orden fijo de colores (theme.css). Lo que pase de 4 se agrupa en "Otros".
const colors = [
  { stroke: 'stroke-chart-1', dot: 'bg-chart-1' },
  { stroke: 'stroke-chart-2', dot: 'bg-chart-2' },
  { stroke: 'stroke-chart-3', dot: 'bg-chart-3' },
  { stroke: 'stroke-chart-4', dot: 'bg-chart-4' },
]

/** Partes de un total, con leyenda. Al pasar por un elemento se muestra en el centro. */
export function DonutChart({ data, title }: Props) {
  const [active, setActive] = useState<number | null>(null)

  const sorted = [...data].sort((a, b) => b.value - a.value)
  const items = sorted.length > 4 ? [...sorted.slice(0, 3), { label: 'Otros', value: sorted.slice(3).reduce((s, d) => s + d.value, 0) }] : sorted
  const total = items.reduce((sum, d) => sum + d.value, 0) || 1
  const percents = items.map((d) => (d.value / total) * 100)
  const shown = active === null ? null : items[active]

  return (
    <figure aria-label={title} className="flex flex-wrap items-center justify-center gap-5">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90">
          {items.map((d, i) => (
            <circle
              key={d.label}
              cx="50"
              cy="50"
              r="40"
              fill="none"
              pathLength={100}
              strokeWidth={active === i ? 19 : 16}
              strokeDasharray={`${Math.max(percents[i] - 0.8, 0)} 100`}
              strokeDashoffset={-percents.slice(0, i).reduce((s, p) => s + p, 0)}
              className={cn('transition-all', colors[i].stroke)}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold">{shown ? `${Math.round(percents[active!])}%` : '100%'}</span>
          <span className="max-w-20 truncate text-xs text-muted">{shown?.label ?? 'Total'}</span>
        </div>
      </div>
      <ul className="min-w-40 flex-1 space-y-1">
        {items.map((d, i) => (
          <li
            key={d.label}
            tabIndex={0}
            className={cn('flex items-center gap-2 rounded-control px-2 py-1 text-sm', active === i && 'bg-primary-soft')}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
          >
            <span aria-hidden className={cn('size-3 shrink-0 rounded-full', colors[i].dot)} />
            <span className="min-w-0 flex-1 truncate">{d.label}</span>
            <span className="font-bold">{Math.round(percents[i])}%</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
