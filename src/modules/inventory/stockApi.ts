import { collection, doc, getDocs, increment, setDoc, type DocumentData, type DocumentReference, type SetOptions } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import type { Stock, StockLine } from './types'

let demo: Stock = {}
const table = () => collection(firebase().db, 'stock')

export async function listStock(): Promise<Stock> {
  if (isDemoMode) return { ...demo }
  return Object.fromEntries((await getDocs(table())).docs.map((d) => [d.id, d.data().qty as number]))
}

/** Conteo real: deja la cantidad exacta que hay. */
export async function setStock(id: string, qty: number) {
  if (isDemoMode) {
    demo[id] = qty
    return
  }
  await setDoc(doc(table(), id), { qty }).catch(() => {
    throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
  })
}

/** Lo que comparten un lote y una transacción de Firestore. */
interface Writer {
  set(ref: DocumentReference, data: DocumentData, options: SetOptions): unknown
}

export const stockRef = (id: string) => doc(table(), id)

/** Suma (sign 1) o resta (sign -1) las líneas, junto con la venta o compra que las origina. */
export function moveStock(writer: Writer, lines: StockLine[], sign: 1 | -1) {
  for (const l of lines) if (l.productId) writer.set(doc(table(), l.productId), { qty: increment(sign * l.quantity) }, { merge: true })
}

export function moveDemoStock(lines: StockLine[], sign: 1 | -1) {
  for (const l of lines) if (l.productId) demo[l.productId] = (demo[l.productId] ?? 0) + sign * l.quantity
}
