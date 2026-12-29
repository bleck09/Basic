import { useState } from 'react'
import { Card } from '@/components/molecules/Card'
import { ComboBox } from '@/components/molecules/ComboBox'
import { StatCard } from '@/components/molecules/StatCard'
import { LineChart } from '@/components/organisms/LineChart'
import { cn } from '@/lib/cn'
import { fromISO, shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Purchase } from '@/modules/inventory/types'
import { productName, type Product } from '@/modules/products/types'
import { priceSeries, type PriceDay } from '../priceSeries'

const shortDay = (iso: string) => fromISO(iso).toLocaleDateString('es', { day: 'numeric', month: 'short' })

/** Los días en que un precio cambió, del más nuevo al más antiguo. */
const changes = (days: PriceDay[], key: 'sale' | 'cost') =>
  days
    .flatMap((day, i) => {
      const before = days[i - 1]?.[key]
      const now = day[key]
      return before === undefined || now === undefined || before === now ? [] : [{ date: day.date, key, before, now }]
    })
    .reverse()

/** Cómo sube y baja el precio de cada producto. */
export function PriceHistory({ products, purchases, from, to, first }: { products: Product[]; purchases: Purchase[]; from: string; to: string; first?: string }) {
  const [chosen, setChosen] = useState('')
  // Al abrir se muestra el que más se vende.
  const product = products.find((p) => p.id === chosen) ?? products.find((p) => productName(p) === first) ?? products[0]
  if (!product) return null

  const days = priceSeries(product, purchases, from, to)
  const today = days[days.length - 1]
  const moved = [...changes(days, 'sale'), ...changes(days, 'cost')].sort((a, b) => b.date.localeCompare(a.date))
  const unit = product.unit
  const price = (value?: number) => (value === undefined ? '—' : money(value))

  return (
    <Card title="Precio por producto">
      <div className="space-y-4">
        <ComboBox aria-label="Producto" value={product.id} onChange={setChosen} options={products.map((p) => ({ value: p.id, label: productName(p) }))} />
        {!today ? (
          <p className="text-sm text-muted">Todavía no tiene precios anotados.</p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <StatCard label={`Venta / ${unit}`} value={price(today.sale)} icon="tag" color="primary" />
              <StatCard label={`Compra / ${unit}`} value={price(today.cost)} icon="bag" color="accentDark" />
              <StatCard label="Diferencia" value={today.sale === undefined || today.cost === undefined ? '—' : money(today.sale - today.cost)} icon="trend" color="accent" />
            </div>
            <LineChart
              title={`Precio de ${productName(product)}`}
              labels={days.map((d) => shortDay(d.date))}
              format={money}
              lines={[
                { name: 'Venta', color: 'var(--color-primary)', values: days.map((d) => d.sale) },
                { name: 'Compra', color: 'var(--color-bronze)', dashed: true, values: days.map((d) => d.cost) },
              ]}
            />
            {moved.length ? (
              <ul className="divide-y divide-border">
                {moved.slice(0, 8).map((c) => {
                  const up = c.now > c.before
                  return (
                    <li key={`${c.key}-${c.date}`} className="flex items-center gap-3 py-2 text-sm">
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">
                          {c.key === 'sale' ? 'Venta' : 'Compra'} {up ? 'subió' : 'bajó'}
                        </span>
                        <span className="block text-xs text-muted">{shortDate(c.date)}</span>
                      </span>
                      <span className="text-xs text-muted">
                        {money(c.before)} → <span className="text-sm font-bold text-text">{money(c.now)}</span>
                      </span>
                      <span className={cn('w-20 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-bold', up ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success')}>
                        {up ? '▲' : '▼'} {money(Math.abs(c.now - c.before))}
                      </span>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="text-center text-sm text-muted">Sin cambios de precio en estas fechas.</p>
            )}
          </>
        )}
      </div>
    </Card>
  )
}
