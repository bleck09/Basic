import type { Product } from '@/modules/products/types'
import type { Receipt, ReceiptLine } from '@/lib/receipt'

export interface Sale extends Receipt {
  sellerId: string
  total: number
  createdAt: number
  /** Venta anulada: queda en el historial, pero no suma. */
  voided: boolean
}

/** Por mayor desde la cantidad que indica cada producto (si tiene ese precio). */
export const isWholesale = (p: Product, quantity: number) => p.wholesale > 0 && quantity >= p.wholesaleFrom

export const lineFor = (p: Product, quantity: number): ReceiptLine => ({
  productId: p.id,
  name: p.name,
  unit: p.unit,
  quantity,
  price: isWholesale(p, quantity) ? p.wholesale : p.retail,
})

/** Lo cobrado en ventas válidas, separado en efectivo y QR. */
export function totals(sales: Sale[]) {
  const valid = sales.filter((s) => !s.voided)
  const sum = (pick: (s: Sale) => number) => valid.reduce((total, s) => total + Math.round(pick(s) * 100), 0) / 100
  const total = sum((s) => s.total)
  const qr = sum((s) => s.qr ?? 0)
  return { count: valid.length, total, qr, cash: Math.round((total - qr) * 100) / 100 }
}
