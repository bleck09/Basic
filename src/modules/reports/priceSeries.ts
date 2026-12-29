// El precio de cada día: si ese día no cambió, sigue el último anotado.
import { addDays, fromISO, today, toISO } from '@/lib/dates'
import type { Purchase } from '@/modules/inventory/types'
import type { Product } from '@/modules/products/types'

export interface PriceDay {
  date: string
  /** Precio por menor y lo último que se pagó al comprarlo. */
  sale?: number
  cost?: number
}

export function priceSeries(product: Product, purchases: Purchase[], from: string, to: string): PriceDay[] {
  const sales = [...(product.history ?? [])].sort((a, b) => a.date.localeCompare(b.date))
  const costs = purchases
    .filter((p) => !p.voided)
    .sort((a, b) => a.createdAt - b.createdAt)
    .flatMap((p) => p.lines.filter((l) => l.productId === product.id && l.price).map((l) => ({ date: p.date, price: l.price! })))
    .sort((a, b) => a.date.localeCompare(b.date))
  const known = [sales[0]?.date, costs[0]?.date].filter(Boolean).sort()[0]
  if (!known) return []
  const last = !to || to > today() ? today() : to
  const year = toISO(addDays(fromISO(last), -365))
  // Antes de la primera anotación no hay nada que mostrar.
  const first = [from || known, known, year].sort()[2]

  const days: PriceDay[] = []
  for (let day = fromISO(first); toISO(day) <= last; day = addDays(day, 1)) {
    const date = toISO(day)
    days.push({ date, sale: sales.findLast((s) => s.date <= date)?.retail, cost: costs.findLast((c) => c.date <= date)?.price })
  }
  return days
}
