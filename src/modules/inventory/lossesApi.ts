import { collection, doc, getDocs, runTransaction } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { listStock, moveDemoStock, moveStock, stockRef } from './stockApi'
import { amount, type Loss } from './types'

let demo: Loss[] = []
const table = () => collection(firebase().db, 'losses')
const notEnough = 'No hay tanto en inventario.'

export async function listLosses(): Promise<Loss[]> {
  const rows = isDemoMode ? demo : (await getDocs(table())).docs.map((d) => ({ ...(d.data() as Omit<Loss, 'id'>), id: d.id }))
  return [...rows].sort((a, b) => b.createdAt - a.createdAt)
}

/** Anota la merma y la descuenta del inventario. */
export async function addLoss(loss: Omit<Loss, 'id' | 'createdAt' | 'voided'>) {
  const data = { ...loss, createdAt: Date.now(), voided: false }
  if (isDemoMode) {
    if (amount((await listStock())[data.productId] ?? 0) < data.quantity) throw new Error(notEnough)
    demo = [...demo, { ...data, id: crypto.randomUUID() }]
    moveDemoStock([data], -1)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const left = ((await tx.get(stockRef(data.productId))).data()?.qty as number | undefined) ?? 0
    if (amount(left) < data.quantity) throw new Error(notEnough)
    tx.set(doc(table()), data)
    moveStock(tx, [data], -1)
  }).catch((error: Error) => {
    throw new Error(error.message === notEnough ? notEnough : 'No se pudo guardar. Revisa tu conexión y las reglas.')
  })
}

/** Anula una merma mal anotada: los kilos vuelven al inventario. */
export async function voidLoss(id: string, voidReason: string, voidedBy: string) {
  if (isDemoMode) {
    const found = demo.find((l) => l.id === id && !l.voided)
    if (!found) return
    demo = demo.map((l) => (l.id === id ? { ...l, voided: true, voidReason, voidedBy } : l))
    moveDemoStock([found], 1)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const ref = doc(table(), id)
    const found = (await tx.get(ref)).data() as Loss | undefined
    if (!found || found.voided) return
    tx.update(ref, { voided: true, voidReason, voidedBy })
    moveStock(tx, [found], 1)
  }).catch(() => {
    throw new Error('No se pudo anular. Revisa tu conexión y las reglas.')
  })
}
