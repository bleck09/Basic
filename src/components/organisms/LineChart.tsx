import { useId, useState, type PointerEvent } from 'react'
import { cn } from '@/lib/cn'

export interface Line {
  name: string
  /** Variable de color del tema, p. ej. "var(--color-primary)". */
  color: string
  dashed?: boolean
  values: (number | undefined)[]
}

interface Props {
  title: string
  /** Una etiqueta por punto (la fecha). */
  labels: string[]
  lines: Line[]
  format?: (value: number) => string
}

/** Líneas sobre el tiempo, con un solo eje; al pasar el dedo o el cursor muestra el día. */
export function LineChart({ title, labels, lines, format = String }: Props) {
  const [at, setAt] = useState<number | null>(null)
  const id = useId()
  const values = lines.flatMap((l) => l.values).filter((v): v is number => v !== undefined)
  // Un poco de aire arriba y abajo para que se note cuánto subió o bajó.
  const low = Math.min(...values)
  const high = Math.max(...values)
  const room = (high - low || high || 1) * 0.15
  const min = Math.max(Math.floor(low - room), 0)
  const max = Math.ceil(high + room)
  const x = (i: number) => (labels.length > 1 ? (i / (labels.length - 1)) * 100 : 50)
  const y = (v: number) => 100 - ((v - min) / (max - min || 1)) * 100
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((t) => min + (max - min) * t)

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setAt(Math.round(Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1) * (labels.length - 1)))
  }

  return (
    <figure aria-label={title}>
      {lines.length > 1 && (
        <figcaption className="mb-2 flex gap-4 text-xs font-semibold">
          {lines.map((line) => (
            <span key={line.name} className="flex items-center gap-1.5">
              <span aria-hidden className="w-5 border-t-[3px]" style={{ borderColor: line.color, borderStyle: line.dashed ? 'dashed' : 'solid' }} />
              {line.name}
            </span>
          ))}
        </figcaption>
      )}
      <div className="flex gap-2 pt-2">
        <div aria-hidden className="flex h-52 flex-col justify-between text-right text-xs text-muted">
          {ticks.map((t, i) => (
            <span key={i} className="h-0 -translate-y-2">
              {Math.round(t * 10) / 10}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1 pr-1.5">
          <div className="relative h-52 touch-pan-y" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)}>
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
              {ticks.map((_, i) => (
                <span key={i} className="border-t border-border" />
              ))}
            </div>
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              {/* Sombra de color que se desvanece bajo cada línea. */}
              {lines.map((line, n) => {
                const known = line.values.flatMap((v, i) => (v === undefined ? [] : [[x(i), y(v)]]))
                return known.length < 2 ? null : (
                  <g key={line.name}>
                    <linearGradient id={`${id}-${n}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" style={{ stopColor: line.color, stopOpacity: line.dashed ? 0.22 : 0.38 }} />
                      <stop offset="1" style={{ stopColor: line.color, stopOpacity: 0 }} />
                    </linearGradient>
                    <polygon fill={`url(#${id}-${n})`} points={[[known[0][0], 100], ...known, [known[known.length - 1][0], 100]].join(' ')} />
                  </g>
                )
              })}
              {lines.map((line) => (
                <polyline
                  key={line.name}
                  style={{ filter: 'drop-shadow(0 4px 3px rgb(0 0 0 / 0.22))' }}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={3}
                  strokeDasharray={line.dashed ? '6 4' : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  points={line.values.flatMap((v, i) => (v === undefined ? [] : [`${x(i)},${y(v)}`])).join(' ')}
                />
              ))}
            </svg>
            {at !== null && <span aria-hidden className="absolute inset-y-0 border-l border-muted" style={{ left: `${x(at)}%` }} />}
            {/* Un punto al final de cada línea y en el día señalado. */}
            {lines.map((line) =>
              [at ?? line.values.length - 1].map((i) => {
                const v = line.values[i]
                return v === undefined ? null : (
                  <span key={line.name} aria-hidden className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface" style={{ left: `${x(i)}%`, top: `${y(v)}%`, background: line.color }} />
                )
              }),
            )}
            {at !== null && (
              <span className={cn('pointer-events-none absolute top-0 z-10 rounded-control border border-border bg-surface px-2 py-1 text-xs font-bold whitespace-nowrap shadow-lg', x(at) > 50 ? '-translate-x-full -ml-2' : 'ml-2')} style={{ left: `${x(at)}%` }}>
                <span className="block text-muted">{labels[at]}</span>
                {lines.map((line) => (
                  <span key={line.name} className="block">
                    {line.name}: {line.values[at] === undefined ? '—' : format(line.values[at])}
                  </span>
                ))}
              </span>
            )}
          </div>
          <div aria-hidden className="mt-2 flex justify-between text-xs text-muted">
            <span>{labels[0]}</span>
            {labels.length > 2 && <span>{labels[Math.floor((labels.length - 1) / 2)]}</span>}
            {labels.length > 1 && <span>{labels[labels.length - 1]}</span>}
          </div>
        </div>
      </div>
    </figure>
  )
}
