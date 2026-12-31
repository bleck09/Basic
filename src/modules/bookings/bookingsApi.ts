import { collection, doc, getDoc, getDocs, query, runTransaction, updateDoc, where } from 'firebase/firestore'
import { daysAgo, today } from '@/lib/dates'
import { firebase, isDemoMode } from '@/lib/firebase'
import { addDemoAbono, writeAbono } from '@/modules/credits/creditsApi'
import type { PayMethod } from '@/modules/credits/types'
import { freeze, type Booking } from './types'

let demo: Booking[] = []
const table = () => collection(firebase().db, 'bookings')
export const bookingRef = (id: string) => doc(table(), id)
const fail = () => {
  throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
}

interface Who {
  seller: string
  sellerId: string
}

/** El adelanto (o su devolución, en negativo) entra en la caja del día en que se mueve. */
export const advanceEntry = (bookingId: string, customer: string, amount: number, method: PayMethod, who: Who) => ({
  customerId: '',
  customer,
  amount,
  method,
  date: today(),
  bookingId,
  ...who,
})

const codeOf = (n: number) => `R-${String(n).padStart(4, '0')}`

export async function getBooking(id: string): Promise<Booking | null> {
  if (isDemoMode) {
    const demoFound = demoBooking(id)
    return demoFound ? freeze(demoFound) : null
  }
  const found = (await getDoc(bookingRef(id))).data()
  return found ? freeze({ ...(found as Omit<Booking, 'id'>), id }) : null
}

/** De las ya entregadas o anuladas se cargan solo las de estos días, para no leer todo el historial. */
export const keptDays = 30

const readBookings = async (limit: ReturnType<typeof where>) =>
  (await getDocs(query(table(), limit))).docs.map((d) => ({ ...(d.data() as Omit<Booking, 'id'>), id: d.id }))

/** Todas las pendientes y las recientes; la más próxima primero. */
export async function listBookings(): Promise<Booking[]> {
  const from = daysAgo(keptDays)
  const rows = isDemoMode
    ? demo.filter((b) => b.status === 'pending' || b.forDate >= from)
    : // Dos consultas; una reserva que sale en las dos queda una sola vez.
      [...new Map((await Promise.all([readBookings(where('status', '==', 'pending')), readBookings(where('forDate', '>=', from))])).flat().map((b) => [b.id, b])).values()]
  return rows.map(freeze).sort((a, b) => `${a.forDate} ${a.time || '99'}`.localeCompare(`${b.forDate} ${b.time || '99'}`) || a.createdAt - b.createdAt)
}

export async function addBooking(booking: Omit<Booking, 'id' | 'code' | 'createdAt' | 'status' | 'date'>): Promise<Booking> {
  // Firestore no admite campos sin valor (precio especial, monto a mano...).
  const data = JSON.parse(JSON.stringify({ ...booking, status: 'pending', date: today(), createdAt: Date.now() })) as Omit<Booking, 'id'>
  const who = { seller: booking.seller, sellerId: booking.sellerId }
  const entry = (id: string) => advanceEntry(id, booking.customer, booking.advance, booking.method, who)
  if (isDemoMode) {
    const id = crypto.randomUUID()
    const saved = { ...data, id, code: codeOf(demo.length + 1) }
    demo = [...demo, saved]
    if (booking.advance > 0) addDemoAbono(entry(id))
    return freeze(saved)
  }
  const counter = doc(firebase().db, 'catalog', 'bookings')
  const ref = doc(table())
  // En una transacción, para que dos celulares no repitan el número.
  return runTransaction(firebase().db, async (tx) => {
    const last: number = (await tx.get(counter)).data()?.last ?? 0
    const saved = { ...data, code: codeOf(last + 1) }
    tx.set(counter, { last: last + 1 })
    tx.set(ref, saved)
    if (booking.advance > 0) writeAbono(tx, entry(ref.id))
    return freeze({ ...saved, id: ref.id })
  }).catch(fail)
}

/** Guarda lo pesado; la reserva sigue pendiente hasta entregarla. */
export async function weighBooking(id: string, change: Pick<Booking, 'items' | 'lines' | 'total'>) {
  if (isDemoMode) return changeDemoBooking(id, change)
  // Firestore no admite campos sin valor.
  await updateDoc(bookingRef(id), JSON.parse(JSON.stringify(change))).catch(fail)
}

/** Anula una reserva pendiente. Con `refund` el adelanto se devuelve de esa forma. */
export async function cancelBooking(id: string, voidReason: string, who: Who, refund: PayMethod | null) {
  const change = { status: 'voided' as const, voidReason, voidedBy: who.seller }
  const back = (b: Booking) => advanceEntry(id, b.customer, -b.advance, refund!, who)
  if (isDemoMode) {
    const found = demo.find((b) => b.id === id && b.status === 'pending')
    if (!found) return
    demo = demo.map((b) => (b.id === id ? { ...b, ...change } : b))
    if (refund && found.advance > 0) addDemoAbono(back(found))
    return
  }
  await runTransaction(firebase().db, async (tx) => {
    const found = (await tx.get(bookingRef(id))).data() as Booking | undefined
    if (!found || found.status !== 'pending') return
    tx.update(bookingRef(id), change)
    if (refund && found.advance > 0) writeAbono(tx, back(found))
  }).catch(fail)
}

export const demoBooking = (id: string) => demo.find((b) => b.id === id)

export function changeDemoBooking(id: string, change: Partial<Booking>) {
  demo = demo.map((b) => (b.id === id ? { ...b, ...change } : b))
}
