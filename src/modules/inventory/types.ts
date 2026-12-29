export interface StockLine {
  productId?: string
  name: string
  unit?: string
  quantity: number
}

export interface Purchase {
  id: string
  /** AAAA-MM-DD */
  date: string
  supplier: string
  /** Lo que se pagó por toda la compra, en Bs. */
  total: number
  /** Kilos o unidades que entraron de cada corte. */
  lines: StockLine[]
  createdAt: number
  voided: boolean
}

export interface Supplier {
  /** Vacío = todavía no se guardó. */
  id: string
  name: string
  phone: string
}

/** Existencias por id de producto. */
export type Stock = Record<string, number>

export const amount = (value: number) => Number(value.toFixed(3))
