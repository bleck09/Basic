import { cn } from '@/lib/cn'
import { amount, stockLevel, stockText } from './types'

const dots = { out: 'bg-danger', low: 'bg-warning', ok: 'bg-success' }

/** Semáforo de lo que queda: rojo agotado, amarillo por acabarse, verde bien. */
export function StockTag({ left, unit, brief, held = 0, className }: { left: number; unit: string; brief?: boolean; /** Apartado por reservas, ya descontado de `left`. */ held?: number; className?: string }) {
  const tag = (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-xs font-bold whitespace-nowrap text-text shadow-sm', className)}>
      <span aria-hidden className={cn('size-2.5 rounded-full', dots[stockLevel(left)])} />
      {brief && left > 0 ? `${amount(left)} ${unit}` : held && left <= 0 ? 'Apartado' : stockText(left, unit)}
    </span>
  )
  if (!held) return tag
  return (
    <span className="flex flex-col items-start gap-1">
      {tag}
      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold whitespace-nowrap text-on-primary shadow-sm">
        {amount(held)} {unit} apartados
      </span>
    </span>
  )
}
