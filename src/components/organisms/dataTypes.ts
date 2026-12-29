import type { ReactNode } from 'react'
import type { IconName } from '@/components/atoms/Icon'
import type { Tone } from '@/components/atoms/IconButton'

export interface Column<T> {
  /** Solo en pantallas anchas; en celular no entra. */
  wide?: boolean
  header: string
  /** Texto de la celda; también se usa para buscar. */
  value: (row: T) => string
  render?: (row: T) => ReactNode
}

/** Datos de la tarjeta; en la tabla forman la primera columna (miniatura, título y código). */
export interface CardInfo {
  image?: string
  title: string
  code?: string
  /** Para la lista del celular: segunda línea, dato a la derecha y etiqueta. */
  subtitle?: string
  /** Icono en vez de foto o iniciales (ventas, pedidos...). */
  icon?: IconName
  value?: string
  badge?: ReactNode
  /** Etiquetas sobre la portada. */
  tags?: ReactNode[]
  stats?: { icon: IconName; label: string; value: string }[]
  details?: { icon: IconName; text: string }[]
  /** Avance de 0 a 100. */
  progress?: number
  /** Participantes, mostrados como avatares superpuestos. */
  people?: { name: string; photo?: string }[]
}

export interface RowAction {
  label: string
  icon: IconName
  tone?: Tone
  onClick: () => void
}
