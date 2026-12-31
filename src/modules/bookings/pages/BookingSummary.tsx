import { money } from '@/lib/money'
import type { ReceiptLine } from '@/lib/receipt'
import { cents, type PayMethod } from '@/modules/credits/types'
import { totalText, unweighed } from '../types'

/** Total, lo pagado y lo que falta (o sobra). */
export function BookingSummary({ total, lines, advance, method }: { total: number; lines: ReceiptLine[]; advance: number; method?: PayMethod }) {
  const rest = cents(total - advance)
  return (
    <dl className="space-y-1 rounded-card bg-primary-soft p-3 text-sm">
      <div className="flex justify-between">
        <dt>Total</dt>
        <dd className="font-bold">{totalText(total, lines)}</dd>
      </div>
      {advance > 0 && (
        <div className="flex justify-between">
          <dt>Pagado{method && ` · ${method}`}</dt>
          <dd className="font-bold">− {money(advance)}</dd>
        </div>
      )}
      {!unweighed(lines) && (
        <div className="flex justify-between text-base font-bold text-primary">
          <dt>{rest < 0 ? 'Devolver' : rest ? 'Falta' : 'Pagado todo'}</dt>
          <dd>{money(Math.abs(rest))}</dd>
        </div>
      )}
    </dl>
  )
}
