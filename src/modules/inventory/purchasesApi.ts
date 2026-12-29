import { collection, deleteDoc, doc, getDocs, runTransaction, setDoc, writeBatch } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { moveDemoStock, moveStock } from './stockApi'
import type { Purchase, Supplier } from './types'

let demo: Purchase[] = []
let demoSuppliers: Supplier[] = []
const table = () => collection(firebase().db, 'purchases')
const suppliers = () => collection(firebase().db, 'suppliers')
const fail = () => {
  throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
}

export async function listPurchases(): Promise<Purchase[]> {
  const rows = isDemoMode ? demo : (await getDocs(table())).docs.map((d) => ({ ...(d.data() as Omit<Purchase, 'id'>), id: d.id }))
  return [...rows].sort((a, b) => b.createdAt - a.createdAt)
}

/** Guarda la compra y suma lo que entró al inventario. */
export async function addPurchase(purchase: Omit<Purchase, 'id' | 'createdAt' | 'voided'>) {
  const data = { ...purchase, createdAt: Date.now(), voided: false }
  if (isDemoMode) {
    demo = [...demo, { ...data, id: crypto.randomUUID() }]
    moveDemoStock(data.lines, 1)
    return
  }
  const batch = writeBatch(firebase().db)
  batch.set(doc(table()), data)
  moveStock(batch, data.lines, 1)
  await batch.commit().catch(fail)
}

/** Corrige una compra: guarda la nueva y anula la anterior, todo junto. */
export async function replacePurchase(id: string, purchase: Omit<Purchase, 'id' | 'createdAt' | 'voided'>) {
  if (isDemoMode) {
    await voidPurchase(id)
    await addPurchase(purchase)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const ref = doc(table(), id)
    const found = (await tx.get(ref)).data() as Purchase | undefined
    if (!found || found.voided) return
    tx.update(ref, { voided: true })
    moveStock(tx, found.lines, -1)
    // Conserva su lugar en la lista.
    tx.set(doc(table()), { ...purchase, createdAt: found.createdAt, voided: false })
    moveStock(tx, purchase.lines, 1)
  }).catch(fail)
}

/** Anula la compra y descuenta lo que había entrado. */
export async function voidPurchase(id: string) {
  if (isDemoMode) {
    const found = demo.find((p) => p.id === id && !p.voided)
    if (!found) return
    demo = demo.map((p) => (p.id === id ? { ...p, voided: true } : p))
    moveDemoStock(found.lines, -1)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const ref = doc(table(), id)
    const found = (await tx.get(ref)).data() as Purchase | undefined
    if (!found || found.voided) return
    tx.update(ref, { voided: true })
    moveStock(tx, found.lines, -1)
  }).catch(fail)
}

export async function listSuppliers(): Promise<Supplier[]> {
  const rows = isDemoMode ? demoSuppliers : (await getDocs(suppliers())).docs.map((d) => ({ ...(d.data() as Omit<Supplier, 'id'>), id: d.id }))
  return [...rows].sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export async function saveSupplier({ id, ...data }: Supplier) {
  if (isDemoMode) {
    const next = { ...data, id: id || crypto.randomUUID() }
    demoSuppliers = [...demoSuppliers.filter((s) => s.id !== next.id), next]
    return
  }
  await setDoc(id ? doc(suppliers(), id) : doc(suppliers()), data).catch(fail)
}

export async function removeSupplier(id: string) {
  if (isDemoMode) {
    demoSuppliers = demoSuppliers.filter((s) => s.id !== id)
    return
  }
  await deleteDoc(doc(suppliers(), id)).catch(fail)
}
