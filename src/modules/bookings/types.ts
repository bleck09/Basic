import { addDays, shortDate, today, toISO } from '@/lib/dates'
import { receiptTotal, type ReceiptLine } from '@/lib/receipt'
import { money } from '@/lib/money'
import type { PayMethod } from '@/modules/credits/types'
import type { Product } from '@/modules/products/types'
import { lineFor } from '@/modules/sales/types'
import type { Item } from '@/modules/sales/useOrders'

/** Una reserva: lo que alguien pidió para recoger después. */
export interface Booking {
  id: string
  /** Número para buscarla (R-0001); las primeras no lo tienen. */
  code?: string
  customer: string
  phone: string
  /** Para cuándo, AAAA-MM-DD, y hora si la dijo. */
  forDate: string
  time: string
  /** Lo que pidió, para volver a armar la venta, y cómo se veía al anotarlo. */
  items: Item[]
  lines: ReceiptLine[]
  total: number
  /** Lo que dejó adelantado (0 = nada) y cómo lo pagó. */
  advance: number
  method: PayMethod
  status: 'pending' | 'delivered' | 'voided'
  /** Cuándo se anotó. */
  date: string
  createdAt: number
  seller: string
  sellerId: string
  saleNumber?: string
  voidReason?: string
  voidedBy?: string
}

/** Pagó todo: el precio queda fijo. Si no, se cobra el del día que recoge. */
export const paidAll = ({ lines, total, advance }: Pick<Booking, 'lines' | 'total' | 'advance'>) => !unweighed(lines) && advance > 0 && advance >= total

export const priceRule = (booking: Booking) => (paidAll(booking) ? 'Precio fijo: ya está pagado.' : 'Precio referencial: se cobra el del día que recoge.')

/** A la pagada se le anota su precio en cada línea, para que pesar, editar o entregar no lo cambien. */
export function freeze(booking: Booking): Booking {
  if (booking.status !== 'pending' || !paidAll(booking)) return booking
  const items = booking.items.map((item, i) => (item.special || !booking.lines[i] ? item : { ...item, special: booking.lines[i].price }))
  return { ...booking, items }
}

/** La pendiente como se cobraría hoy; las líneas con precio fijo no cambian. */
export function priced(booking: Booking, products: Product[]): Booking {
  if (booking.status !== 'pending') return booking
  const lines = booking.items.map((item, i) => {
    const product = products.find((p) => p.id === item.productId)
    if (!product) return booking.lines[i]
    const sameCut = booking.items.filter((x) => x.productId === item.productId).reduce((sum, x) => sum + x.quantity, 0)
    return lineFor(product, item.quantity, item.special, sameCut, item.charged)
  })
  return { ...booking, lines, total: receiptTotal(lines) }
}

export const tomorrow = () => toISO(addDays(new Date(), 1))

/** Cuándo se anotó, con la hora. */
export const bookedAt = ({ date, createdAt }: Pick<Booking, 'date' | 'createdAt'>) =>
  `${shortDate(date)}, ${new Date(createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`

/** "Hoy 10:00", "Mañana" o la fecha. */
export function when({ forDate, time }: Pick<Booking, 'forDate' | 'time'>) {
  const day = forDate === today() ? 'Hoy' : forDate === tomorrow() ? 'Mañana' : shortDate(forDate)
  return time ? `${day} ${time}` : day
}

export const bookingItems = (booking: Booking) => booking.lines.map((l) => (l.quantity ? `${l.quantity} ${l.unit} ${l.name}` : `${l.name} (${later(l.unit).toLowerCase()})`)).join(', ')

/** Una línea sin cantidad se pesa (o cuenta) después. */
export const later = (unit?: string) => (unit === 'unidad' ? 'Por contar' : 'Por pesar')
export const unweighed = (lines: ReceiptLine[]) => lines.some((l) => !l.quantity)
/** El total; con algo por pesar es solo una parte. */
export const totalText = (total: number, lines: ReceiptLine[]) => (!unweighed(lines) ? money(total) : total ? `${money(total)} +` : 'Por pesar')

const plain = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Por número, nombre o celular. "1" encuentra la R-0001. */
export function matches({ code = '', customer, phone }: Booking, search: string) {
  const text = plain(search.trim())
  const digits = /^(r-?)?\d+$/.test(text) ? text.replace(/\D/g, '') : ''
  if (digits && code && Number(code.slice(2)) === Number(digits)) return true
  return plain(customer).includes(text) || plain(code) === text || (digits.length >= 3 && phone.includes(digits))
}

/** Lo que se guarda de un corte cuando una reserva todavía no dice cuánto. */
const guess = (unit?: string) => (unit === 'unidad' ? 1 : 3)

/** Horas que se espera a quien no llegó a su hora; pasadas, la carne se libera. */
const graceHours = 3

/**
 * `late`: ya pasó su hora y todavía se le espera. `gone`: no llegó.
 * Sin hora anotada se le espera hasta que termina el día.
 */
export function lateness({ forDate, time }: Pick<Booking, 'forDate' | 'time'>): 'late' | 'gone' | null {
  if (!time) return forDate < today() ? 'gone' : null
  const passed = Date.now() - new Date(`${forDate}T${time}`).getTime()
  if (passed <= 0) return null
  return passed < graceHours * 3_600_000 ? 'late' : 'gone'
}

/** Cuánto pide una reserva de cada producto. */
function amountsOf(lines: ReceiptLine[]) {
  const amounts: Record<string, number> = {}
  const guessed = new Set<string>()
  for (const l of lines) {
    if (!l.productId) continue
    // Por pesar cuenta una sola vez por corte en cada reserva.
    const quantity = l.quantity || (guessed.has(l.productId) ? 0 : guess(l.unit))
    if (!l.quantity) guessed.add(l.productId)
    amounts[l.productId] = (amounts[l.productId] ?? 0) + quantity
  }
  return amounts
}

/**
 * Carne apartada por producto: reservas pendientes hasta mañana. La de quien no llegó se libera.
 * `skip` es la reserva que se está entregando: lo suyo sí se puede vender.
 */
export function heldStock(bookings: Booking[], skip?: string) {
  const held: Record<string, number> = {}
  const to = tomorrow()
  for (const booking of bookings) {
    const { id, status, forDate, lines } = booking
    if (id === skip || status !== 'pending' || forDate > to || lateness(booking) === 'gone') continue
    for (const [productId, quantity] of Object.entries(amountsOf(lines))) held[productId] = (held[productId] ?? 0) + quantity
  }
  return held
}

/** Con cuántos días de anticipación se avisa lo que falta comprar. */
const noticeDays = 2

/**
 * Lo reservado de hoy a `noticeDays` días frente al inventario, por corte.
 * `date` es el primer día en que ya no alcanza.
 */
export function toBuy(bookings: Booking[], stock: Record<string, number>) {
  const to = toISO(addDays(new Date(), noticeDays))
  const coming = bookings.filter((b) => b.status === 'pending' && b.forDate <= to && lateness(b) !== 'gone').sort((a, b) => a.forDate.localeCompare(b.forDate))
  const rows: Record<string, { id: string; name: string; unit: string; need: number; have: number; buy: number; date: string }> = {}
  for (const { forDate, lines } of coming) {
    for (const [id, quantity] of Object.entries(amountsOf(lines))) {
      const line = lines.find((l) => l.productId === id)!
      const row = (rows[id] ??= { id, name: line.name, unit: line.unit ?? '', need: 0, have: stock[id] ?? 0, buy: 0, date: '' })
      row.need += quantity
      row.buy = Math.max(Math.round((row.need - row.have) * 1000) / 1000, 0)
      if (row.buy && !row.date) row.date = forDate
    }
  }
  return Object.values(rows)
}

/** Las pendientes para hoy, con las atrasadas. */
export const dueToday = (bookings: Booking[]) => bookings.filter((b) => b.status === 'pending' && b.forDate <= today())
