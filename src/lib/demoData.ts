// DEMOSTRACIÓN: datos de ejemplo en memoria para enseñar y practicar. Al recargar vuelve a empezar.
// Solo corre en modo demo (sin base real); se activa con `npm run demo`.
import { addDays, daysAgo, today, toISO } from '@/lib/dates'
import { asset } from '@/lib/asset'
import { isDemoMode } from '@/lib/firebase'
import { receiptTotal } from '@/lib/receipt'
import { addBooking } from '@/modules/bookings/bookingsApi'
import { tomorrow } from '@/modules/bookings/types'
import { addAbono, saveCustomer } from '@/modules/credits/creditsApi'
import { addLoss } from '@/modules/inventory/lossesApi'
import { addPurchase, saveSupplier } from '@/modules/inventory/purchasesApi'
import { listProducts, saveProducts } from '@/modules/products/productsApi'
import { emptyProduct, type Product } from '@/modules/products/types'
import { addSale } from '@/modules/sales/salesApi'
import { lineFor } from '@/modules/sales/types'

/** Nombre, precio por menor, por mayor, foto y kilos comprados. */
const cuts: [string, number, number, string, number][] = [
  ['Chuleta', 45, 40, 'chuleta', 60],
  ['Costilla', 42, 38, 'costilla', 50],
  ['Pierna', 38, 34, 'pierna', 45],
  ['Paleta', 35, 31, 'paleta', 40],
  ['Panceta', 40, 36, 'tocino', 30],
  ['Cabeza', 20, 17, 'cabeza', 20],
  ['Patas', 18, 15, 'patitas', 6],
]

const seller = { seller: 'Sara Super', sellerId: 'superadmin' }
const other = { seller: 'Andrés Admin', sellerId: 'admin' }

export async function loadDemoData() {
  if (!isDemoMode) return
  await saveProducts(cuts.map(([name, retail, wholesale, photo]) => ({ ...emptyProduct, name, retail, wholesale, wholesaleFrom: 10, picture: asset(`landing/ficha-${photo}.webp`) })))
  const products = await listProducts()
  const cut = (name: string) => products.find((p) => p.name === name) as Product
  const line = (name: string, quantity: number) => lineFor(cut(name), quantity)

  await saveSupplier({ id: '', name: 'Granja El Valle', phone: '70011223' })
  await saveSupplier({ id: '', name: 'Frigorífico Central', phone: '70044556' })
  const bought = cuts.map(([name, retail, , , quantity]) => ({ productId: cut(name).id, name: cut(name).name, unit: 'kg', quantity, price: Math.round(retail * 0.65), total: Math.round(retail * 0.65) * quantity }))
  await addPurchase({ date: daysAgo(6), supplier: 'Granja El Valle', total: bought.reduce((sum, l) => sum + l.total, 0), lines: bought })

  // Una semana de ventas, para que la gráfica y los reportes tengan qué mostrar.
  const week: [number, string, number, 'Efectivo' | 'QR', typeof seller][] = [
    [6, 'Chuleta', 3, 'Efectivo', seller],
    [5, 'Costilla', 5, 'QR', other],
    [4, 'Pierna', 12, 'Efectivo', seller],
    [3, 'Panceta', 2, 'Efectivo', other],
    [2, 'Chuleta', 4, 'QR', seller],
    [1, 'Paleta', 6, 'Efectivo', other],
    [1, 'Cabeza', 5, 'Efectivo', seller],
    [0, 'Chuleta', 2, 'Efectivo', seller],
    [0, 'Costilla', 3, 'QR', other],
  ]
  for (const [ago, name, quantity, payment, who] of week) {
    const lines = [line(name, quantity)]
    const total = receiptTotal(lines)
    await addSale({ ...who, date: daysAgo(ago), customer: 'Sin nombre', payment, lines, total, cash: payment === 'Efectivo' ? total : 0, qr: payment === 'QR' ? total : 0, change: 0 })
  }

  // Fiados: una debe todo y otro ya abonó una parte.
  for (const [name, phone, cutName, quantity, paid] of [['Doña Rosa', '71234567', 'Costilla', 4, 0], ['Don Mario', '72345678', 'Pierna', 6, 100]] as const) {
    const customerId = await saveCustomer({ id: '', name, phone })
    const lines = [line(cutName, quantity)]
    await addSale({ ...seller, date: daysAgo(2), customerId, customer: name, payment: 'Fiado', lines, total: receiptTotal(lines), cash: 0, qr: 0, change: 0, paid: 0 })
    if (paid) await addAbono({ ...seller, customerId, customer: name, amount: paid, method: 'Efectivo', date: today() })
  }

  await addLoss({ ...seller, productId: cut('Patas').id, name: cut('Patas').name, unit: 'kg', quantity: 1, reason: 'Se dañó', value: 18, date: daysAgo(1) })

  // Reservas: con adelanto, pagada completa, por pesar y una ya entregada.
  const reserve = async (customer: string, phone: string, forDate: string, time: string, wanted: [string, number][], pays: 'none' | 'part' | 'all') => {
    const lines = wanted.map(([name, quantity]) => line(name, quantity))
    const total = receiptTotal(lines)
    const items = wanted.map(([name, quantity], key) => ({ key: key + 1, productId: cut(name).id, quantity }))
    return addBooking({ ...seller, customer, phone, forDate, time, items, lines, total, advance: pays === 'all' ? total : pays === 'part' ? 50 : 0, method: 'Efectivo' })
  }
  await reserve('Laura Quispe', '73456789', today(), '', [['Chuleta', 3], ['Panceta', 2]], 'part')
  await reserve('Luis Mamani', '74567890', tomorrow(), '10:00', [['Pierna', 8]], 'all')
  await reserve('Carmen Flores', '75678901', toISO(addDays(new Date(), 2)), '', [['Costilla', 0]], 'none')
  // Esta pide más Patas de las que hay: enseña el aviso "Falta carne".
  await reserve('Restaurante El Sabor', '76789012', tomorrow(), '', [['Patas', 10]], 'part')

  const done = await reserve('Maykel Rojas', '77890123', today(), '', [['Chuleta', 2]], 'part')
  const total = done.total
  await addSale({ ...other, date: today(), customer: done.customer, payment: 'Efectivo', lines: done.lines, total, cash: total - done.advance, qr: 0, change: 0, bookingId: done.id, advance: done.advance, advanceMethod: done.method })
}
