import { appConfig } from '@/config/app'

export interface StockLine {
  productId?: string
  name: string
  unit?: string
  quantity: number
  /** Solo en compras: precio por kg, lo pagado por ese corte y lo que costaba antes de la rebaja. */
  price?: number
  total?: number
  list?: number
}

export interface Purchase {
  id: string
  /** AAAA-MM-DD */
  date: string
  supplier: string
  /** Lo que se pagó por toda la compra, en Bs. */
  total: number
  /** Kilos o unidades que entraron de cada corte. */
  lines: StockLine[]
  createdAt: number
  voided: boolean
  voidReason?: string
  voidedBy?: string
}

export interface Supplier {
  /** Vacío = todavía no se guardó. */
  id: string
  name: string
  phone: string
  /** Ya no se le compra; se puede volver a habilitar. */
  disabled?: boolean
}

export const lossReasons = ['Hueso', 'Grasa', 'Se dañó', 'Otro'] as const
export type LossReason = (typeof lossReasons)[number]

/** Carne que se perdió y no se pudo vender. */
export interface Loss {
  id: string
  productId: string
  name: string
  unit: string
  quantity: number
  reason: LossReason
  /** Lo que se habría cobrado, a precio por menor. */
  value: number
  /** AAAA-MM-DD */
  date: string
  seller: string
  sellerId: string
  createdAt: number
  voided: boolean
  voidReason?: string
  voidedBy?: string
}

/** Existencias por id de producto. */
export type Stock = Record<string, number>

export const amount = (value: number) => Number(value.toFixed(3))

export const stockLevel = (left: number) => (left <= 0 ? 'out' : left <= appConfig.lowStock ? 'low' : 'ok')

export const stockText = (left: number, unit: string) => (left <= 0 ? 'Agotado' : `Quedan ${amount(left)} ${unit}`)

/** El primer corte de la venta que no alcanza, con lo que queda de él. */
export function shortage(lines: StockLine[], stock: Stock) {
  const asked: Record<string, number> = {}
  for (const l of lines) if (l.productId) asked[l.productId] = (asked[l.productId] ?? 0) + l.quantity
  const short = lines.find((l) => l.productId && amount(asked[l.productId]) > amount(stock[l.productId] ?? 0))
  if (!short) return null
  const left = amount(stock[short.productId!] ?? 0)
  return `No alcanza ${short.name}: ${left > 0 ? `quedan ${left} ${short.unit ?? ''}` : 'está agotado'}`
}
