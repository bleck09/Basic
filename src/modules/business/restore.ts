// Cargar una copia: SOLO agrega lo que falta. Nunca borra ni pisa lo que ya está en la base.
import { collection, doc, getDoc, getDocs, writeBatch } from 'firebase/firestore'
import { appConfig } from '@/config/app'
import { firebase, isDemoMode } from '@/lib/firebase'
import { catalog, read, tables, type Progress } from './backup'

type Data = Record<string, unknown> & { id: string }

export interface Plan {
  /** Cuándo se sacó la copia. */
  date: string
  add: { table: string; id: string; data: Record<string, unknown> }[]
  /** Cuántos ya están y no se tocan. */
  kept: number
}

/** Los usuarios no se cargan: sus cuentas viven en Authentication y se crean de nuevo. */
const restorable = ['catalog', ...tables.filter((t) => t !== 'users')]

async function existing(): Promise<Record<string, Map<string, Record<string, unknown>>>> {
  const byId = (rows: Data[]) => new Map(rows.map((r) => [r.id, r as Record<string, unknown>]))
  if (isDemoMode) {
    const data = (await read(() => {})) as Record<string, Data[]>
    return Object.fromEntries(restorable.map((t) => [t, byId((data[t] ?? []).map((r) => ({ ...r, id: r.id ?? (r.number as string) })))]))
  }
  const { db } = firebase()
  const rows = await Promise.all(
    restorable.map(async (table) => {
      if (table !== 'catalog') return (await getDocs(collection(db, table))).docs.map((d) => ({ ...d.data(), id: d.id }))
      const found = await Promise.all(catalog.map((id) => getDoc(doc(db, table, id))))
      return found.filter((d) => d.exists()).map((d) => ({ ...d.data(), id: d.id }))
    }),
  )
  return Object.fromEntries(restorable.map((t, i) => [t, byId(rows[i])]))
}

/** Lee el archivo y compara con la base. No escribe nada. */
export async function planRestore(file: File): Promise<Plan> {
  let copy: Record<string, unknown>
  try {
    copy = JSON.parse(await file.text())
  } catch {
    throw new Error('Ese archivo no es una copia.')
  }
  if (copy?.system !== appConfig.name) throw new Error(`Ese archivo no es una copia de ${appConfig.name}.`)
  const now = await existing()
  const plan: Plan = { date: String(copy.date ?? ''), add: [], kept: 0 }
  for (const table of restorable) {
    for (const row of (copy[table] ?? []) as Data[]) {
      // Las ventas se guardan con su número como nombre.
      const id = String(row.id ?? row.number)
      const data: Record<string, unknown> = { ...row }
      delete data.id
      const found = now[table].get(id)
      // El contador de ventas y reservas solo puede avanzar, para no repetir números.
      const behind = table === 'catalog' && typeof data.last === 'number' && !!found && Number(found.last) < data.last
      if (found && !behind) plan.kept++
      else plan.add.push({ table, id, data })
    }
  }
  return plan
}

export async function applyRestore({ add }: Plan, onProgress: Progress) {
  if (isDemoMode) throw new Error('En la demostración no se cargan datos.')
  const { db } = firebase()
  // De a pocos: las fotos pesan y las reglas permiten pocas consultas por envío.
  const size = 10
  for (let from = 0; from < add.length; from += size) {
    const batch = writeBatch(db)
    for (const { table, id, data } of add.slice(from, from + size)) batch.set(doc(db, table, id), data)
    await batch.commit().catch(() => {
      throw new Error(`Se cargaron ${from} de ${add.length}. Revisa las reglas o tu conexión y vuelve a intentar.`)
    })
    onProgress(Math.min(from + size, add.length), add.length)
  }
}
