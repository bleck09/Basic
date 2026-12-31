import { addDays, fromISO, shortDate, today, toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import { receiptTotal } from '@/lib/receipt'
import type { Abono } from '@/modules/credits/types'
import type { Loss, Purchase, StockLine } from '@/modules/inventory/types'
import { totals, type Sale } from '@/modules/sales/types'
import { result, type Closing } from './types'

/** Todo lo de una fecha, listo para imprimir. */
export interface DayReport {
  title: string
  /** Lo vendido, a la derecha del título. */
  total: string
  /** Uno o varios días seguidos sin ventas, compras ni cierre: una sola franja. */
  quiet: boolean
  info: [string, string][]
  sales: string[][]
  purchases: string[][]
}

interface Data {
  from: string
  to: string
  sales: Sale[]
  purchases: Purchase[]
  closings: Closing[]
  abonos: Abono[]
  losses: Loss[]
}

const hour = (time: number) => new Date(time).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
const cut = (l: Pick<StockLine, 'quantity' | 'unit' | 'name'>) => `${l.quantity} ${l.unit ?? ''} ${l.name}`

/** Un bloque por cada fecha del periodo, también las que no tuvieron ventas. */
export function dayByDay({ from, to, sales, purchases, closings, abonos, losses }: Data): DayReport[] {
  const dates = [...sales, ...purchases, ...closings, ...losses].map((x) => x.date).sort()
  const first = from || dates[0]
  const limit = to || dates[dates.length - 1]
  if (!first || !limit) return []
  // No se listan días que todavía no llegaron.
  const last = limit > today() ? today() : limit
  const days: DayReport[] = []
  let idle: Date[] = []
  const flush = () => {
    if (!idle.length) return
    const [start, end] = [shortDate(toISO(idle[0])), shortDate(toISO(idle[idle.length - 1]))]
    const title = idle.length === 1 ? `Sin ventas: ${start}` : `Sin ventas del ${start} al ${end} (${idle.length} días)`
    days.push({ title, total: '', quiet: true, info: [], sales: [], purchases: [] })
    idle = []
  }

  for (let day = fromISO(first); toISO(day) <= last; day = addDays(day, 1)) {
    const date = toISO(day)
    const sold = sales.filter((s) => s.date === date && !s.voided).sort((a, b) => a.createdAt - b.createdAt)
    const bought = purchases.filter((p) => p.date === date && !p.voided)
    const closing = closings.find((c) => c.date === date)
    const paid = abonos.filter((a) => a.date === date && !a.voided)
    const wasted = losses.filter((l) => l.date === date && !l.voided)
    if (!sold.length && !bought.length && !closing && !paid.length && !wasted.length) {
      idle.push(day)
      continue
    }
    flush()
    const name = day.toLocaleDateString('es', { weekday: 'long' })
    const title = `${name[0].toUpperCase()}${name.slice(1)}, ${shortDate(date)}${sold.length ? '' : ' · Sin ventas'}`
    const info: [string, string][] = []

    {
      // Se empieza con lo anotado al cerrar o, si falta, con lo que quedó antes.
      const before = closings.filter((c) => c.date < date && c.left !== undefined).sort((a, b) => b.date.localeCompare(a.date))[0]
      const opening = closing?.opening ?? before?.left
      const sum = totals(sold, paid)
      const credit = sold.filter((s) => s.payment === 'Fiado').reduce((total, s) => total + s.total, 0)
      info.push(['Empezó la caja con', opening === undefined ? 'Sin dato' : money(opening)])
      info.push(['Vendido', `${money(sum.total)} (${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'})`])
      info.push(['Cobrado en efectivo', money(sum.cash)])
      info.push(['Cobrado por QR', money(sum.qr)])
      if (credit) info.push(['Fiado', money(credit)])
      const listed = (rows: Abono[]) => rows.map((a) => `${a.customer} ${money(a.amount)}`).join(', ')
      const debts = paid.filter((a) => !a.bookingId)
      const advances = paid.filter((a) => a.bookingId)
      if (debts.length) info.push(['Abonos de fiados', listed(debts)])
      if (advances.length) info.push(['Adelantos de reservas', listed(advances)])
      if (wasted.length) info.push(['Merma', wasted.map((l) => `${cut(l)} (${l.reason})`).join(', ')])
      if (closing) {
        if (closing.out) info.push(['Gastos', `${money(closing.out)}${closing.note ? ` · ${closing.note}` : ''}`])
        info.push(['Cerró la caja', `${closing.seller} · ${hour(closing.createdAt)}`])
        info.push(['Contado', `${money(closing.counted)} · ${result(closing.difference)}`])
        if (closing.left !== undefined) info.push(['Dejó en caja / se llevó', `${money(closing.left)} / ${money(closing.taken ?? 0)}`])
      } else info.push(['Cierre de caja', 'Sin cerrar'])
    }

    days.push({
      title,
      total: money(totals(sold, paid).total),
      quiet: false,
      info,
      sales: sold.map((s) => [
        hour(s.createdAt),
        [...s.lines.map((l) => `${cut(l)}: ${money(receiptTotal([l]))}`), ...(s.discount ? [`Rebaja: -${money(s.discount)}`] : [])].join('\n'),
        s.customer,
        s.payment,
        money(s.total),
        s.seller,
      ]),
      purchases: bought.map((p) => [p.supplier, p.lines.map(cut).join('\n'), money(p.total)]),
    })
  }
  flush()
  return days
}
