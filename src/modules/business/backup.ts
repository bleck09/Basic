import { collection, doc, FirestoreError, getDoc, getDocs } from 'firebase/firestore'
import { appConfig } from '@/config/app'
import { today } from '@/lib/dates'
import { firebase, isDemoMode } from '@/lib/firebase'
import { listBookings } from '@/modules/bookings/bookingsApi'
import { listProducts } from '@/modules/products/productsApi'
import { listSales } from '@/modules/sales/salesApi'

/**
 * Lo que entra en la copia. Una colección nueva del negocio se agrega aquí.
 * Fuera quedan `private` (CI), `profiles` y `resets`; las cuentas de Authentication no se pueden copiar.
 */
export const tables = ['products', 'stock', 'sales', 'bookings', 'purchases', 'suppliers', 'customers', 'payments', 'losses', 'closings', 'users']

/** En `catalog` las reglas dan permiso documento por documento: pedir la carpeta entera se rechaza. */
export const catalog = ['business', 'categories', 'sales', 'bookings']

/** Cuánto va: pasos hechos y pasos en total. */
export type Progress = (done: number, total: number) => void

const key = 'backup.last'

/** Cada cuántos días se recuerda sacar la copia. */
const every = 7

/** Cuándo se descargó la última en este equipo (AAAA-MM-DD, o vacío). */
export const lastBackup = () => localStorage.getItem(key) ?? ''

export const backupDue = () => {
  const last = lastBackup()
  return !last || Date.now() - new Date(`${last}T00:00`).getTime() >= every * 86_400_000
}

export async function read(onProgress: Progress): Promise<Record<string, unknown>> {
  // En modo demo no hay base: va lo principal que hay en memoria.
  if (isDemoMode) return { products: await listProducts(), sales: await listSales('', ''), bookings: await listBookings() }
  const { db } = firebase()
  const total = tables.length + 1
  const data: Record<string, unknown> = {}
  // Una por una, para mostrar el avance y decir cuál falló.
  let name = 'catalog'
  try {
    const found = await Promise.all(catalog.map((id) => getDoc(doc(db, name, id))))
    data[name] = found.filter((d) => d.exists()).map((d) => ({ ...d.data(), id: d.id }))
    for (const [i, table] of tables.entries()) {
      onProgress(i + 1, total)
      name = table
      data[name] = (await getDocs(collection(db, name))).docs.map((d) => ({ ...d.data(), id: d.id }))
    }
  } catch (error) {
    const denied = error instanceof FirestoreError && error.code === 'permission-denied'
    throw new Error(denied ? `Sin permiso para leer "${name}". Revisa las reglas.` : 'No se pudo sacar la copia. Revisa tu conexión.')
  }
  onProgress(total, total)
  return data
}

/** Descarga todos los datos del negocio en un archivo. */
export async function downloadBackup(onProgress: Progress) {
  const data = { system: appConfig.name, date: new Date().toISOString(), ...(await read(onProgress)) }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `copia-${appConfig.name.toLowerCase().replace(/\s+/g, '-')}-${today()}.json`
  link.click()
  // Con calma: algunos celulares tardan en empezar la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
  localStorage.setItem(key, today())
}
