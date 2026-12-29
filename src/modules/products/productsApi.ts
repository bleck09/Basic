import { collection, doc, getDoc, getDocs, setDoc, writeBatch } from 'firebase/firestore'
import { firebase, isDemoMode } from '@/lib/firebase'
import { defaultCategories, emptyProduct, starterNames, type Product } from './types'

let demo: Product[] = []
let demoCategories = defaultCategories
let demoHidden: string[] = []
const table = () => collection(firebase().db, 'products')
/** Las categorías van juntas en un solo documento. */
const categoriesDoc = () => doc(firebase().db, 'catalog', 'categories')
const fail = () => {
  throw new Error('No se pudo guardar. Revisa tu conexión y las reglas.')
}

export async function listProducts(): Promise<Product[]> {
  const rows = isDemoMode ? demo : (await getDocs(table())).docs.map((d) => ({ ...emptyProduct, ...(d.data() as Partial<Product>), id: d.id }))
  return [...rows].sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

/** Crea o actualiza varios productos a la vez. */
export async function saveProducts(products: Product[]) {
  const now = Date.now()
  if (isDemoMode) {
    for (const p of products) {
      const next = { ...p, id: p.id || crypto.randomUUID(), updatedAt: now }
      demo = demo.some((d) => d.id === next.id) ? demo.map((d) => (d.id === next.id ? next : d)) : [...demo, next]
    }
    return
  }
  const batch = writeBatch(firebase().db)
  for (const { id, ...data } of products) batch.set(id ? doc(table(), id) : doc(table()), { ...data, updatedAt: now })
  await batch.commit().catch(fail)
}

export async function saveProduct(product: Product) {
  if (isDemoMode || !product.id) return saveProducts([product])
  const { id, ...data } = product
  await setDoc(doc(table(), id), { ...data, updatedAt: Date.now() }).catch(fail)
}

export const loadStarter = () => saveProducts(starterNames.map((name) => ({ ...emptyProduct, name })))

export async function listCategories(): Promise<string[]> {
  if (isDemoMode) return demoCategories
  return (await getDoc(categoriesDoc())).data()?.names ?? defaultCategories
}

export async function listHiddenCategories(): Promise<string[]> {
  if (isDemoMode) return demoHidden
  return (await getDoc(categoriesDoc())).data()?.hidden ?? []
}

/** Deshabilitar no borra nada: se puede volver a habilitar. */
export async function saveHiddenCategories(names: string[], hidden: string[]) {
  if (isDemoMode) {
    demoHidden = hidden
    return
  }
  await setDoc(categoriesDoc(), { names, hidden }).catch(fail)
}

/** Guarda la lista y, si se cambió un nombre, lo cambia también en sus productos. */
export async function saveCategories(names: string[], renamed: Product[] = [], hidden?: string[]) {
  if (isDemoMode) {
    demoCategories = names
    if (hidden) demoHidden = hidden
    if (renamed.length) await saveProducts(renamed)
    return
  }
  const batch = writeBatch(firebase().db)
  batch.set(categoriesDoc(), { names, ...(hidden && { hidden }) }, { merge: true })
  for (const { id, ...data } of renamed) batch.set(doc(table(), id), { ...data, updatedAt: Date.now() })
  await batch.commit().catch(fail)
}
