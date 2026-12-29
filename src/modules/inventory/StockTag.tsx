import { cn } from '@/lib/cn'
import { amount, stockLevel, stockText } from './types'

const dots = { out: 'bg-danger', low: 'bg-warning', ok: 'bg-success' }

/** Semáforo de lo que queda: rojo agotado, amarillo por acabarse, verde bien. */
export function StockTag({ left, unit, brief, className }: { left: number; unit: string; brief?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-xs font-bold whitespace-nowrap text-text shadow-sm', className)}>
      <span aria-hidden className={cn('size-2.5 rounded-full', dots[stockLevel(left)])} />
      {brief && left > 0 ? `${amount(left)} ${unit}` : stockText(left, unit)}
    </span>
  )
}
