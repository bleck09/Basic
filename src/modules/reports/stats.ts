// Cuentas que comparten el inicio y los reportes.
import { addDays, fromISO, toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import { receiptTotal, type ReceiptLine } from '@/lib/receipt'
import { amount } from '@/modules/inventory/types'
import { productName, type Product } from '@/modules/products/types'
import { totals, type Sale } from '@/modules/sales/types'

/** Ventas de cada día entre dos fechas, también los que no vendieron (como mucho los últimos 31). */
export function byDay(sales: Sale[], from?: string, to?: string) {
  const dates = sales.map((s) => s.date).sort()
  const first = from || dates[0]
  const last = to || dates[dates.length - 1]
  if (!first || !last) return []
  const days: { label: string; value: number }[] = []
  for (let day = fromISO(first); toISO(day) <= last; day = addDays(day, 1)) {
    const iso = toISO(day)
    days.push({ label: String(day.getDate()), value: totals(sales.filter((s) => s.date === iso)).total })
  }
  return days.slice(-31)
}

/** Mermas agrupadas por corte, las que más cuestan primero. */
export function lossByCut(losses: { name: string; unit: string; quantity: number; value: number }[], products: Product[] = []) {
  return topCuts([{ voided: false, lines: losses.map((l) => ({ name: l.name, unit: l.unit, quantity: l.quantity, total: l.value })) }], products)
}

/** Cortes por dinero (vendido o comprado); con la foto del producto si la tiene. */
export function topCuts(sales: { voided: boolean; lines: (Pick<ReceiptLine, 'name' | 'unit' | 'quantity' | 'total'> & { price?: number })[] }[], products: Product[] = []) {
  const cuts = new Map<string, { quantity: number; total: number; unit: string }>()
  for (const line of sales.filter((s) => !s.voided).flatMap((s) => s.lines)) {
    const cut = cuts.get(line.name) ?? { quantity: 0, total: 0, unit: line.unit ?? '' }
    cuts.set(line.name, { ...cut, quantity: cut.quantity + line.quantity, total: cut.total + receiptTotal([{ ...line, price: line.price ?? 0 }]) })
  }
  return [...cuts]
    .sort(([, a], [, b]) => b.total - a.total)
    .map(([name, cut]) => ({ name, detail: `${amount(cut.quantity)} ${cut.unit}`, value: money(cut.total), total: cut.total, image: products.find((p) => productName(p) === name)?.picture }))
}
