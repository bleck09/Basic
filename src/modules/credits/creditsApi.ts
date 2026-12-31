import { collection, doc, getDocs, increment, query, runTransaction, setDoc, updateDoc, where, writeBatch, type DocumentData, type DocumentReference, type SetOptions } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import type { Abono, Customer } from './types'

let demo: Customer[] = []
let demoAbonos: Abono[] = []
const customers = () => collection(firebase().db, 'customers')
const abonos = () => collection(firebase().db, 'payments')
const fail = () => {
  throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
}

export async function listCustomers(): Promise<Customer[]> {
  const rows = isDemoMode ? demo : (await getDocs(customers())).docs.map((d) => ({ ...(d.data() as Omit<Customer, 'id'>), id: d.id }))
  return [...rows].sort((a, b) => b.balance - a.balance || a.name.localeCompare(b.name, 'es'))
}

/** Crea o cambia nombre y celular (nunca la deuda). Devuelve el id. */
export async function saveCustomer({ id, name, phone }: Pick<Customer, 'id' | 'name' | 'phone'>) {
  if (isDemoMode) {
    const next = id || crypto.randomUUID()
    demo = id ? demo.map((c) => (c.id === id ? { ...c, name, phone } : c)) : [...demo, { id: next, name, phone, balance: 0 }]
    return next
  }
  if (id) {
    await updateDoc(doc(customers(), id), { name, phone }).catch(fail)
    return id
  }
  const ref = doc(customers())
  await setDoc(ref, { name, phone, balance: 0 }).catch(fail)
  return ref.id
}

/** Lo que comparten un lote y una transacción de Firestore. */
interface Writer {
  set(ref: DocumentReference, data: DocumentData, options?: SetOptions): unknown
}

type NewAbono = Omit<Abono, 'id' | 'createdAt' | 'voided'>

/** Suma a la deuda (o resta, si es negativo) junto con lo que la origina. */
export function moveBalance(writer: Writer, id: string, delta: number) {
  writer.set(doc(customers(), id), { balance: increment(delta) }, { merge: true })
}

/** Guarda el abono y baja la deuda. */
export function writeAbono(writer: Writer, abono: NewAbono) {
  writer.set(doc(abonos()), { ...abono, createdAt: Date.now(), voided: false })
  if (abono.customerId) moveBalance(writer, abono.customerId, -abono.amount)
}

export function moveDemoBalance(id: string, delta: number) {
  demo = demo.map((c) => (c.id === id ? { ...c, balance: c.balance + delta } : c))
}

export function addDemoAbono(abono: NewAbono) {
  demoAbonos = [...demoAbonos, { ...abono, id: crypto.randomUUID(), createdAt: Date.now(), voided: false }]
  moveDemoBalance(abono.customerId, -abono.amount)
}

export async function addAbono(abono: NewAbono) {
  if (isDemoMode) return addDemoAbono(abono)
  const batch = writeBatch(firebase().db)
  writeAbono(batch, abono)
  await batch.commit().catch(fail)
}

/** Anula un abono mal anotado: la deuda vuelve (una sola vez). */
export async function voidAbono(id: string, voidReason: string, voidedBy: string) {
  if (isDemoMode) {
    const found = demoAbonos.find((a) => a.id === id && !a.voided)
    if (!found) return
    demoAbonos = demoAbonos.map((a) => (a.id === id ? { ...a, voided: true, voidReason, voidedBy } : a))
    moveDemoBalance(found.customerId, found.amount)
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const ref = doc(abonos(), id)
    const found = (await tx.get(ref)).data() as Abono | undefined
    if (!found || found.voided) return
    tx.update(ref, { voided: true, voidReason, voidedBy })
    moveBalance(tx, found.customerId, found.amount)
  }).catch(fail)
}

const readAbonos = async (...limits: ReturnType<typeof where>[]) =>
  (await getDocs(query(abonos(), ...limits))).docs.map((d) => ({ ...(d.data() as Omit<Abono, 'id'>), id: d.id }))

export async function listAbonos(from: string, to: string): Promise<Abono[]> {
  if (isDemoMode) return demoAbonos.filter((a) => a.date >= from && a.date <= to)
  return readAbonos(where('date', '>=', from), where('date', '<=', to))
}

export async function abonosOf(customerId: string): Promise<Abono[]> {
  if (isDemoMode) return demoAbonos.filter((a) => a.customerId === customerId)
  return readAbonos(where('customerId', '==', customerId))
}
