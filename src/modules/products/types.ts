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
}

export const emptyProduct: Product = { id: '', name: '', category: 'Cerdo', unit: 'kg', retail: 0, wholesale: 0, wholesaleFrom: 10, picture: '', active: true, updatedAt: 0 }

/** Lista inicial del negocio; los precios se ponen después. */
export const starterNames = ['Kjaras', 'Paleta', 'Pierna', 'Chuleta', 'Costilla', 'Panceta', 'Cabeza', 'Patas']
