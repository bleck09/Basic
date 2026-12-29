import { collection, doc, getDocs, query, runTransaction, updateDoc, where } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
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

/** Guarda la venta con el siguiente número, sin que dos cajas repitan uno. */
export async function addSale(sale: Omit<Sale, 'number' | 'createdAt' | 'voided'>): Promise<Sale> {
  const base = { ...sale, createdAt: Date.now(), voided: false }
  if (isDemoMode) {
    const saved = { ...base, number: pad(demo.length + 1) }
    demo = [...demo, saved]
    return saved
  }
  const counter = doc(firebase().db, 'catalog', 'sales')
  return runTransaction(firebase().db, async (tx) => {
    const last: number = (await tx.get(counter)).data()?.last ?? 0
    const saved = { ...base, number: pad(last + 1) }
    tx.set(counter, { last: last + 1 })
    tx.set(doc(table(), saved.number), saved)
    return saved
  }).catch(fail)
}

export async function voidSale(number: string) {
  if (isDemoMode) {
    demo = demo.map((s) => (s.number === number ? { ...s, voided: true } : s))
    return
  }
  await updateDoc(doc(table(), number), { voided: true }).catch(fail)
}
