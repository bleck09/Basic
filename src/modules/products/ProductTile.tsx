import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { Product } from './types'

interface Props {
  product: Product
  /** Texto de abajo: el precio o lo que corresponda. */
  footer: string
  /** Etiqueta de arriba a la izquierda (el semáforo). */
  tag?: ReactNode
  /** Lo que ya se anotó de este producto; además lo marca con borde. */
  added?: string
  disabled?: boolean
  onClick: () => void
}

/** Producto con su foto para tocar y agregar. */
export function ProductTile({ product, footer, tag, added, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'relative flex h-28 w-full flex-col justify-end overflow-hidden rounded-card p-3 text-left text-on-primary shadow-md transition active:scale-95 disabled:opacity-40',
        'bg-linear-to-br from-primary to-accent',
        added && 'ring-4 ring-success',
      )}
    >
      {product.picture ? (
        <>
          <img src={product.picture} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-0 bg-linear-to-t from-overlay to-transparent" />
        </>
      ) : (
        <span aria-hidden className="absolute -top-6 -right-6 size-20 rounded-full bg-on-primary/20" />
      )}
      <span className="absolute top-2 left-2">{tag}</span>
      {added && <span className="absolute top-2 right-2 rounded-full bg-success px-2 py-0.5 text-xs font-bold text-on-primary">{added}</span>}
      <span className="relative text-xs font-bold tracking-wide uppercase opacity-80">{product.category}</span>
      <span className="relative truncate text-lg font-bold">{product.name}</span>
      <span className="relative text-sm font-semibold">{footer}</span>
    </button>
  )
}
