/** Categorías con las que empieza el negocio; después se crean, cambian o borran. */
export const defaultCategories = ['Cerdo', 'Res', 'Pollo', 'Embutidos', 'Otros']

export type Unit = 'kg' | 'unidad'

export interface Product {
  /** Vacío = todavía no se guardó. */
  id: string
  name: string
  category: string
  unit: Unit
  /** Precio por menor y por mayor, en Bs por kg o por unidad. */
  retail: number
  wholesale: number
  /** Cantidad desde la que se cobra por mayor. */
  wholesaleFrom: number
  /** Foto en WebP (data URL) o vacío. */
  picture: string
  active: boolean
  updatedAt: number
  /** Cómo fue cambiando el precio: una anotación por cada día en que cambió. */
  history?: PriceChange[]
}

export interface PriceChange {
  /** AAAA-MM-DD */
  date: string
  retail: number
  wholesale: number
}

export const emptyProduct: Product = { id: '', name: '', category: 'Cerdo', unit: 'kg', retail: 0, wholesale: 0, wholesaleFrom: 10, picture: '', active: true, updatedAt: 0 }

/** Nombre con su categoría, para no confundir dos cortes iguales (chuleta de cerdo y de res). */
export const productName = (p: Product) => (p.name.toLowerCase().includes(p.category.toLowerCase()) ? p.name : `${p.name} · ${p.category}`)

/** Lista inicial del negocio; los precios se ponen después. */
export const starterNames = ['Kjaras', 'Paleta', 'Pierna', 'Chuleta', 'Costilla', 'Panceta', 'Cabeza', 'Patas']
