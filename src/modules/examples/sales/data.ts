// DATOS DE EJEMPLO en memoria: en un sistema real vienen de la base de datos.
import type { Receipt } from '@/lib/receipt'

export const products = [
  { value: 'yogur', label: 'Yogur', price: 7.8 },
  { value: 'gaseosa', label: 'Gaseosa 2L', price: 12 },
  { value: 'galletas', label: 'Galletas', price: 3 },
  { value: 'pan', label: 'Pan', price: 1 },
  { value: 'agua', label: 'Agua 600ml', price: 5 },
  { value: 'leche', label: 'Leche', price: 7 },
]

const line = (value: string, quantity: number) => {
  const product = products.find((p) => p.value === value)!
  return { name: product.label, quantity, price: product.price }
}

export const sales: Receipt[] = [
  { number: '0004', date: '2026-12-28', customer: 'María López', seller: 'Andrés Admin', payment: 'QR', lines: [line('gaseosa', 2), line('galletas', 4)] },
  { number: '0003', date: '2026-12-28', customer: 'Sin nombre', seller: 'Sara Super', payment: 'Efectivo', lines: [line('pan', 10), line('leche', 2)] },
  { number: '0002', date: '2026-12-27', customer: 'Jorge Rojas', seller: 'Andrés Admin', payment: 'Efectivo', lines: [line('yogur', 3)] },
  { number: '0001', date: '2026-12-26', customer: 'Ana Quispe', seller: 'Sara Super', payment: 'QR', lines: [line('agua', 6), line('galletas', 2), line('yogur', 1)] },
]

export function addSale(sale: Omit<Receipt, 'number'>) {
  const saved = { ...sale, number: String(sales.length + 1).padStart(4, '0') }
  sales.unshift(saved)
  return saved
}
