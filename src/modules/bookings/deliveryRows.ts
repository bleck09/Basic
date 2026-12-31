import { shortDate, toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import { cents } from '@/modules/credits/types'
import { saleHour, type Sale } from '@/modules/sales/types'
import type { Booking } from './types'

/** Cuándo se entregó, con la hora. */
export const deliveredAt = (sale: Sale) => `${shortDate(toISO(new Date(sale.createdAt)))}, ${saleHour(sale)}`

/** Cómo se terminó de pagar una reserva ya entregada. */
export function deliveryRows(booking: Booking, sale: Sale): [string, string][] {
  const used = sale.advance ?? 0
  const rest = cents(sale.total - used)
  const back = cents(booking.advance - used)
  const rows: [string, string][] = used > 0 ? [[`Adelanto · ${sale.advanceMethod}`, money(used)]] : []
  if (sale.payment === 'Fiado') rows.push(['Pagó al recoger', money(sale.paid ?? 0)], ['Quedó debiendo', money(cents(rest - (sale.paid ?? 0)))])
  else if (rest > 0) rows.push([`Pagó al recoger · ${sale.payment}`, money(rest)])
  if (back > 0) rows.push(['Se le devolvió', money(back)])
  return rows
}
