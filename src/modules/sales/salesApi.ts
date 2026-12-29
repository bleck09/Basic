import { collection, doc, FirestoreError, getDocs, query, runTransaction, where } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { addDemoAbono, moveBalance, moveDemoBalance, writeAbono } from '@/modules/credits/creditsApi'
import type { PayMethod } from '@/modules/credits/types'
import { listStock, moveDemoStock, moveStock, stockRef } from '@/modules/inventory/stockApi'
import { shortage, type Stock } from '@/modules/inventory/types'
import type { Sale } from './types'

let demo: Sale[] = []
const table = () => collection(firebase().db, 'sales')
const pad = (n: number) => String(n).padStart(5, '0')
const fail = () => {
  throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
}

/** Ventas entre dos fechas (vacío = sin límite), de la más nueva a la más antigua. */
export async function listSales(from: string, to: string): Promise<Sale[]> {
  const inRange = (s: Sale) => (!from || s.date >= from) && (!to || s.date <= to)
  const limits = [...(from ? [where('date', '>=', from)] : []), ...(to ? [where('date', '<=', to)] : [])]
  const rows = isDemoMode ? demo.filter(inRange) : (await getDocs(query(table(), ...limits))).docs.map((d) => d.data() as Sale)
  return [...rows].sort((a, b) => b.createdAt - a.createdAt)
}

export async function salesOf(customerId: string): Promise<Sale[]> {
  if (isDemoMode) return demo.filter((s) => s.customerId === customerId)
  return (await getDocs(query(table(), where('customerId', '==', customerId)))).docs.map((d) => d.data() as Sale)
}

/** Guarda la venta con el siguiente número, sin que dos cajas repitan uno. */
export async function addSale(sale: Omit<Sale, 'number' | 'createdAt' | 'voided'>, method: PayMethod = 'Efectivo'): Promise<Sale> {
  const base = { ...sale, createdAt: Date.now(), voided: false }
  // Fiado: el total va a la deuda y lo que deja pagado queda como primer abono.
  const { customerId, customer, total, date, seller, sellerId, paid = 0 } = sale
  const abono = customerId && paid > 0 ? { customerId, customer, amount: paid, method, date, seller, sellerId } : null
  if (isDemoMode) {
    const short = shortage(base.lines, await listStock())
    if (short) throw new Error(short)
    const saved = { ...base, number: pad(demo.length + 1) }
    demo = [...demo, saved]
    moveDemoStock(saved.lines, -1)
    if (customerId) moveDemoBalance(customerId, total)
    if (abono) addDemoAbono(abono)
    return saved
  }
  const counter = doc(firebase().db, 'catalog', 'sales')
  return runTransaction(firebase().db, async (tx) => {
    const last: number = (await tx.get(counter)).data()?.last ?? 0
    // Se vuelve a mirar el inventario aquí: otra caja pudo vender lo mismo recién.
    const ids = [...new Set(base.lines.flatMap((l) => (l.productId ? [l.productId] : [])))]
    const stock: Stock = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, (await tx.get(stockRef(id))).data()?.qty ?? 0])))
    const short = shortage(base.lines, stock)
    if (short) throw new Error(short)
    const saved = { ...base, number: pad(last + 1) }
    tx.set(counter, { last: last + 1 })
    tx.set(doc(table(), saved.number), saved)
    moveStock(tx, saved.lines, -1)
    if (customerId) moveBalance(tx, customerId, total)
    if (abono) writeAbono(tx, abono)
    return saved
  }).catch((error) => {
    if (error instanceof FirestoreError) fail()
    throw error
  })
}

/** Anula la venta y devuelve la carne al inventario (una sola vez). */
export async function voidSale(number: string, voidReason: string, voidedBy: string) {
  const change = { voided: true, voidReason, voidedBy }
  if (isDemoMode) {
    const found = demo.find((s) => s.number === number && !s.voided)
    if (!found) return
    demo = demo.map((s) => (s.number === number ? { ...s, ...change } : s))
    moveDemoStock(found.lines, 1)
    if (found.customerId) moveDemoBalance(found.customerId, -found.total)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const ref = doc(table(), number)
    const found = (await tx.get(ref)).data() as Sale | undefined
    if (!found || found.voided) return
    tx.update(ref, change)
    moveStock(tx, found.lines, 1)
    if (found.customerId) moveBalance(tx, found.customerId, -found.total)
  }).catch(fail)
}
