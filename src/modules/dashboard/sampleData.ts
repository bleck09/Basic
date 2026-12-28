// DATOS DE EJEMPLO: reemplazar por los datos reales de cada sistema (p. ej. consultas a Firestore).
import type { RankingItem } from '@/components/organisms/TopRanking'

const amounts = [120, 90, 0, 210, 160, 240, 80, 0, 190, 260, 140, 110, 300, 90, 470, 180, 130, 220, 0, 160, 200, 250, 170, 320, 210, 180, 210]
const sold = amounts.reduce((total, value) => total + value, 0)
const cost = 3612.5
const qr = 1770

export const summary = { sold, sales: 62, cost, profit: sold - cost, expenses: 180, cash: sold - qr, qr, myOrders: 8 }

export const salesByDay = amounts.map((value, i) => {
  const day = String(i + 1).padStart(2, '0')
  return { date: `2026-12-${day}`, label: day, value }
})

export const topProducts: RankingItem[] = [
  { name: 'Yogur', detail: '96 u.', value: 'Bs 748.80' },
  { name: 'Gaseosa 2L', detail: '74 u.', value: 'Bs 888.00' },
  { name: 'Galletas', detail: '61 u.', value: 'Bs 183.00' },
  { name: 'Pan', detail: '55 u.', value: 'Bs 55.00' },
  { name: 'Agua 600ml', detail: '48 u.', value: 'Bs 240.00' },
  { name: 'Leche', detail: '39 u.', value: 'Bs 273.00' },
]

export const salesByCategory = [
  { label: 'Bebidas', value: 1970 },
  { label: 'Lácteos', value: 1315 },
  { label: 'Snacks', value: 938 },
  { label: 'Panadería', value: 310 },
  { label: 'Limpieza', value: 157 },
]
