import { cn } from '@/lib/cn'

interface Props {
  data: { label: string; value: number }[]
  format?: (value: number) => string
  /** Nombre para lectores de pantalla. */
  title: string
}

/** Barras de una sola serie, con valor al pasar el cursor o enfocar. */
export function BarChart({ data, format = String, title }: Props) {
  const highest = Math.max(...data.map((d) => d.value), 1)
  // Tope "redondo" del eje.
  const magnitude = 10 ** Math.floor(Math.log10(highest))
  const top = Math.ceil(highest / magnitude) * magnitude
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((t) => top * t)

  return (
    <figure aria-label={title} className="flex gap-2 pt-2">
      <div aria-hidden className="flex h-48 flex-col justify-between text-right text-xs text-muted">
        {ticks.map((t) => (
          <span key={t} className="h-0 -translate-y-2">
            {t}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div>
          <div className="relative h-48">
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
              {ticks.map((t) => (
                <span key={t} className="border-t border-border" />
              ))}
            </div>
            <ul className="relative flex h-full items-stretch gap-0.5">
              {data.map((d, i) => (
                <li key={d.label} tabIndex={0} aria-label={`${d.label}: ${format(d.value)}`} className="group relative flex flex-1 items-end justify-center">
                  <span className="w-full max-w-5 rounded-t bg-linear-to-t from-primary to-primary-light group-hover:brightness-110" style={{ height: `${(d.value / top) * 100}%` }} />
                  <span
                    className={cn(
                      'pointer-events-none absolute top-0 z-10 hidden rounded-control border border-border bg-surface px-2 py-1 text-xs font-bold whitespace-nowrap shadow-lg group-hover:block group-focus:block',
                      i < 3 ? 'left-0' : i > data.length - 4 ? 'right-0' : '',
                    )}
                  >
                    Día {d.label} · {format(d.value)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden className="mt-1 flex gap-0.5 text-xs text-muted">
            {data.map((d, i) => (
              // Con muchos días, en celular se muestra una etiqueta sí y otra no.
              <span key={d.label} className={cn('flex min-w-0 flex-1 justify-center', data.length > 14 && i % 2 === 1 && 'max-sm:invisible')}>
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  )
}
