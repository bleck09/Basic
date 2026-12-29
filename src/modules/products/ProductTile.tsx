import type { ReactNode } from 'react'
import { Icon } from '@/components/atoms/Icon'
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

/** Producto para tocar y agregar: la foto se ve entera y los datos van debajo. */
export function ProductTile({ product, footer, tag, added, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-card border border-border bg-surface text-left shadow-md transition active:scale-95 disabled:opacity-40',
        added && 'ring-4 ring-success',
      )}
    >
      <span className="relative block h-32 w-full bg-linear-to-br from-primary to-accent">
        {product.picture ? (
          <img src={product.picture} alt="" className="size-full object-cover" />
        ) : (
          <span aria-hidden className="flex size-full items-center justify-center text-on-primary">
            <Icon name="box" className="size-10" />
          </span>
        )}
        <span className="absolute top-2 left-2">{tag}</span>
        {added && <span className="absolute top-2 right-2 rounded-full bg-success px-2 py-0.5 text-xs font-bold text-on-primary">{added}</span>}
      </span>
      <span className="block w-full px-3 py-2">
        <span className="block truncate font-bold" title={product.name}>
          {product.name}
        </span>
        <span className="block truncate text-sm font-bold text-primary">{footer}</span>
      </span>
    </button>
  )
}
