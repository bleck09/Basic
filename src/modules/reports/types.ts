import { money } from '@/lib/money'

export const result = (difference: number) => (difference === 0 ? 'Cuadra' : difference > 0 ? `Sobra ${money(difference)}` : `Falta ${money(-difference)}`)

/** Cierre de caja de un día. */
export interface Closing {
  /** AAAA-MM-DD; hay uno por día. */
  date: string
  /** Efectivo con el que se abrió. */
  opening: number
  /** Efectivo que salió de la caja (gastos, pagos). */
  out: number
  note: string
  /** Lo que debería haber y lo que se contó. */
  expected: number
  counted: number
  difference: number
  /** Cobrado en el día. */
  cash: number
  qr: number
  total: number
  /** Los cierres antiguos no tienen estos tres. */
  credit?: number
  /** Efectivo que se dejó en la caja y el que se llevaron. */
  left?: number
  taken?: number
  seller: string
  sellerId: string
  createdAt: number
}
