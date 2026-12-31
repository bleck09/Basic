export interface Customer {
  /** Vacío = todavía no se guardó. */
  id: string
  name: string
  phone: string
  /** Lo que debe, en Bs; negativo = tiene saldo a favor. Solo cambia con ventas fiadas y abonos. */
  balance: number
}

export const payMethods = ['Efectivo', 'QR'] as const
export type PayMethod = (typeof payMethods)[number]

/** Abono de un cliente a su deuda. */
export interface Abono {
  id: string
  customerId: string
  customer: string
  amount: number
  method: PayMethod
  /** AAAA-MM-DD */
  date: string
  createdAt: number
  seller: string
  sellerId: string
  voided: boolean
  voidReason?: string
  voidedBy?: string
  /** Si es el adelanto (o la devolución, en negativo) de una reserva; no baja deudas. */
  bookingId?: string
}

export const cents = (value: number) => Math.round(value * 100) / 100
