import { Icon } from '@/components/atoms/Icon'
import type { Product } from './types'

/** Foto pequeña del producto para listas. */
export function ProductThumb({ product }: { product?: Pick<Product, 'picture'> }) {
  return product?.picture ? (
    <img src={product.picture} alt="" className="size-12 shrink-0 rounded-control object-cover" />
  ) : (
    <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-control bg-linear-to-br from-primary to-accent text-on-primary">
      <Icon name="box" className="size-5" />
    </span>
  )
}
