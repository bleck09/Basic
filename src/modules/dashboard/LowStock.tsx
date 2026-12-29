import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { FROM_LIST } from '@/app/router/useAppHistory'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { Card } from '@/components/molecules/Card'
import { daysAgo } from '@/lib/dates'
import { StockTag } from '@/modules/inventory/StockTag'
import { amount, stockLevel, type Stock } from '@/modules/inventory/types'
import { ProductThumb } from '@/modules/products/ProductThumb'
import { productName, type Product } from '@/modules/products/types'
import { listSales } from '@/modules/sales/salesApi'
import type { Sale } from '@/modules/sales/types'

/** Días que se miran para saber qué se vende seguido. */
const DAYS = 14
const SHOWN = 5

/** Lo que hay que comprar: solo lo que sí se vende, primero lo de todos los días. */
export function LowStock({ products, stock, week }: { products: Product[]; stock: Stock; week: Sale[] }) {
  // La semana ya la trae el inicio; la anterior casi no cambia y no se vuelve a pedir a cada rato.
  const from = daysAgo(DAYS - 1)
  const to = daysAgo(7)
  const before = useQuery({ queryKey: ['sales', from, to], queryFn: () => listSales(from, to), staleTime: 60 * 60 * 1000 })

  const sold = new Map<string, { times: number; quantity: number }>()
  for (const sale of [...week, ...(before.data ?? [])]) {
    if (sale.voided) continue
    for (const line of sale.lines) {
      if (!line.productId) continue
      const found = sold.get(line.productId) ?? { times: 0, quantity: 0 }
      sold.set(line.productId, { times: found.times + 1, quantity: found.quantity + line.quantity })
    }
  }

  const low = products.map((product) => ({ product, left: amount(stock[product.id] ?? 0), sold: sold.get(product.id) })).filter((r) => stockLevel(r.left) !== 'ok')
  // Lo que no se vendió en estos días no se avisa: queda en el inventario.
  const urgent = low.filter((r) => r.sold).sort((a, b) => b.sold!.times - a.sold!.times || a.left - b.left)
  if (!urgent.length) return null

  return (
    <Card title="Por acabarse">
      <ul className="divide-y divide-border">
        {urgent.slice(0, SHOWN).map(({ product, left, sold }) => (
          <li key={product.id} className="flex items-center gap-3 py-2">
            <ProductThumb product={product} />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 font-semibold">{productName(product)}</span>
              <span className="block text-xs text-muted">
                Vendiste {amount(sold!.quantity)} {product.unit} en {DAYS} días
              </span>
            </span>
            <StockTag left={left} unit={product.unit} brief />
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Link to="/app/compras/nueva" state={FROM_LIST.state} className={buttonStyles()}>
          Registrar compra
        </Link>
        <Link to="/app/inventario" className="text-sm font-bold text-primary">
          Ver inventario ({low.length} por acabarse)
        </Link>
      </div>
    </Card>
  )
}
