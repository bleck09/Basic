import { useState } from 'react'
import { Icon } from '@/components/atoms/Icon'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Pagination } from '@/components/molecules/Pagination'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'
import type { Purchase } from '@/modules/inventory/types'
import { ProductThumb } from '@/modules/products/ProductThumb'
import type { Product } from '@/modules/products/types'
import type { Sale } from '@/modules/sales/types'
import { byPeriod, stepFor, type Period } from '../periods'
import { topCuts } from '../stats'
import type { Closing } from '../types'
import { Figures } from './Figures'

interface Props {
  sales: Sale[]
  purchases: Purchase[]
  closings: Closing[]
  products: Product[]
}

const headings = { day: 'Día por día', week: 'Semana por semana', month: 'Mes por mes' }

/** Todo lo de las fechas elegidas en el calendario: cifras, productos y cada día. */
export function Details({ sales, purchases, closings, products }: Props) {
  const [open, setOpen] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(12)
  const step = stepFor([...sales, ...purchases].map((x) => x.date))
  const periods = byPeriod(step, sales, purchases, closings)
  const current = Math.min(page, Math.max(Math.ceil(periods.length / pageSize) - 1, 0))
  const best = Math.max(...periods.map((p) => p.sold), 0)

  if (!periods.length) return <EmptyState title="Sin movimiento" icon="chart" />

  return (
    <div className="space-y-4">
      <Figures
        sales={sales}
        bought={periods.reduce((total, p) => total + p.bought, 0)}
        spent={periods.reduce((total, p) => total + p.spent, 0)}
      />
      {!!sales.length && (
        <Card title="Productos vendidos">
          <Bars sales={sales} products={products} />
        </Card>
      )}
      {/* Con un solo periodo no hay nada que comparar. */}
      {periods.length > 1 && (
        <>
          <h2 className="text-sm font-bold tracking-wider text-primary uppercase">{headings[step]}</h2>
          <ul className="space-y-2">
            {periods.slice(current * pageSize, (current + 1) * pageSize).map((period) => (
              <li key={period.key} className="overflow-hidden rounded-card border border-border bg-surface">
                <Row period={period} products={products} open={open === period.key} best={period.sold === best && best > 0} onToggle={() => setOpen(open === period.key ? '' : period.key)} />
                {open === period.key && (
                  <div className="space-y-3 border-t border-border p-4">
                    <Figures sales={period.sales} bought={period.bought} spent={period.spent} />
                    <Bars sales={period.sales} products={products} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            page={current}
            pageSize={pageSize}
            total={periods.length}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size)
              setPage(0)
            }}
          />
        </>
      )}
    </div>
  )
}

function Row({ period, products, open, best, onToggle }: { period: Period; products: Product[]; open: boolean; best: boolean; onToggle: () => void }) {
  const top = topCuts(period.sales, products)[0]
  return (
    <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-bg">
      <ProductThumb product={{ picture: top?.image ?? '' }} />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          {period.title}
          {best && <Icon name="crown" className="ml-1 inline size-4 text-gold" />}
        </span>
        <span className="block truncate text-xs text-muted">{top ? `Más vendido: ${top.name}` : 'Sin ventas'}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block font-bold text-primary">{money(period.sold)}</span>
        <span className="block text-xs text-muted">
          {period.count} {period.count === 1 ? 'venta' : 'ventas'}
        </span>
      </span>
      <Icon name="next" className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-90')} />
    </button>
  )
}

// Oro, plata y bronce para los tres primeros.
const places = ['border-gold bg-gold/25', 'border-silver bg-silver/30', 'border-bronze bg-bronze/25']

/** Precio al que se vendió; si hubo más de uno (por mayor, por menor), el menor y el mayor. */
function priceOf(sales: Sale[], name: string) {
  const prices = sales.flatMap((s) => s.lines).filter((l) => l.name === name)
  if (!prices.length) return ''
  const unit = prices[0].unit ?? ''
  const low = Math.min(...prices.map((l) => l.price))
  const high = Math.max(...prices.map((l) => l.price))
  return `${low === high ? money(low) : `${money(low)} a ${money(high)}`} / ${unit}`
}

/** Un producto por fila, del que más dinero dejó al que menos. */
function Bars({ sales, products }: { sales: Sale[]; products: Product[] }) {
  const cuts = topCuts(sales, products)
  const top = cuts[0]?.total || 1
  return (
    <ol className="space-y-3">
      {cuts.map((cut, i) => (
        <li key={cut.name} className="flex items-center gap-2 sm:gap-3">
          <span className={cn('flex h-9 w-10 shrink-0 items-center justify-center rounded-control border text-base font-bold', places[i] ?? 'border-border bg-bg text-muted')}>
            #{i + 1}
          </span>
          <ProductThumb product={{ picture: cut.image ?? '' }} />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2 text-sm font-bold">
              <span className="min-w-0 truncate">{cut.name}</span>
              <span className="shrink-0 text-primary">{cut.value}</span>
            </span>
            <span aria-hidden className="my-1 block h-2 overflow-hidden rounded-full bg-primary-soft">
              <span className="block h-full rounded-full bg-linear-to-r from-primary to-accent" style={{ width: `${(cut.total / top) * 100}%` }} />
            </span>
            <span className="block text-xs text-muted">
              {cut.detail} · {priceOf(sales.filter((s) => !s.voided), cut.name)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
