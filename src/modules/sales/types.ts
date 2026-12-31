import type { Abono } from '@/modules/credits/types'
import { productName, type Product } from '@/modules/products/types'
import type { Receipt, ReceiptLine } from '@/lib/receipt'

export interface Sale extends Receipt {
  sellerId: string
  /** Solo en las fiadas. */
  customerId?: string
  total: number
  /** Venta de una reserva: lo que ya había pagado antes y cómo. */
  bookingId?: string
  advance?: number
  advanceMethod?: 'Efectivo' | 'QR'
  createdAt: number
  /** Venta anulada: queda en el historial, pero no suma. */
  voided: boolean
  /** Por qué se anuló y quién lo hizo. */
  voidReason?: string
  voidedBy?: string
}

/** Por mayor desde la cantidad que indica cada producto (si tiene ese precio). */
export const isWholesale = (p: Product, quantity: number) => p.wholesale > 0 && quantity >= p.wholesaleFrom

/** En el mercado se cobra en bolivianos enteros. */
export const roundBs = (value: number) => (value > 0 ? Math.max(Math.round(value), 1) : 0)

/**
 * `charged` es lo que se cobra si se quiere otro monto distinto al redondeado.
 * `special` es el precio por kilo o unidad pactado con ese cliente. `sameCut` es todo lo que
 * lleva de ese corte en la venta (aunque vaya en varias líneas): decide el precio por mayor.
 */
export function lineFor(p: Product, quantity: number, special?: number, sameCut = quantity, charged?: number): ReceiptLine {
  const normal = isWholesale(p, sameCut) ? p.wholesale : p.retail
  const price = special || normal
  const suggested = roundBs(quantity * price)
  const total = charged || suggested
  return { productId: p.id, name: productName(p), unit: p.unit, quantity, price, total, ...(price < normal && { list: normal }), ...(total < suggested && { off: suggested - total }) }
}

/** Todo lo que se le rebajó al cliente en una venta. */
export const rebate = (s: Sale) => s.lines.reduce((total, l) => total + ((l.list ?? l.price) - l.price) * l.quantity + (l.off ?? 0), s.discount ?? 0)

export const saleHour = (sale: Sale) => new Date(sale.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
export const saleItems = (sale: Sale) => sale.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ')

/** Lo vendido y el dinero que entró: ventas cobradas más abonos de fiados. */
export function totals(sales: Sale[], abonos?: Abono[]) {
  const valid = sales.filter((s) => !s.voided)
  const paid = (abonos ?? []).filter((a) => !a.voided)
  const sum = <T>(rows: T[], pick: (row: T) => number) => rows.reduce((total, row) => total + Math.round(pick(row) * 100), 0) / 100
  const charged = valid.filter((s) => s.payment !== 'Fiado')
  const by = (method: string) => sum(paid.filter((a) => a.method === method), (a) => a.amount)
  // Con los abonos a mano (caja), el adelanto ya se contó el día que entró; sin ellos (reportes), va con su venta.
  const before = (s: Sale) => s.advance ?? 0
  const advanceQr = abonos ? 0 : sum(charged, (s) => (s.advanceMethod === 'QR' ? before(s) : 0))
  return {
    count: valid.length,
    total: sum(valid, (s) => s.total),
    cash: sum(charged, (s) => s.total - (s.qr ?? 0) - (abonos ? before(s) : 0)) - advanceQr + by('Efectivo'),
    qr: sum(charged, (s) => s.qr ?? 0) + advanceQr + by('QR'),
  }
}
