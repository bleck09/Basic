import { collection, doc, getDocs, setDoc } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import type { Closing } from './types'

let demo: Closing[] = []
const table = () => collection(firebase().db, 'closings')

export async function listClosings(): Promise<Closing[]> {
  const rows = isDemoMode ? demo : (await getDocs(table())).docs.map((d) => d.data() as Closing)
  return [...rows].sort((a, b) => b.date.localeCompare(a.date))
}

export async function saveClosing(closing: Closing) {
  if (isDemoMode) {
    demo = [...demo.filter((c) => c.date !== closing.date), closing]
    return
  }
  await setDoc(doc(table(), closing.date), closing).catch(() => {
    throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
  })
}
