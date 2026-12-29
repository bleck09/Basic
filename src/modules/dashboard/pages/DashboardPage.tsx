import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { StatCard } from '@/components/molecules/StatCard'
import { BarChart } from '@/components/organisms/BarChart'
import { TopRanking } from '@/components/organisms/TopRanking'
import { can } from '@/config/permissions'
import { daysAgo, today } from '@/lib/dates'
import { money } from '@/lib/money'
import { listAbonos, listCustomers } from '@/modules/credits/creditsApi'
import { useAuth } from '@/modules/auth/useAuth'
import { listStock } from '@/modules/inventory/stockApi'
import { StockTag } from '@/modules/inventory/StockTag'
import { amount, stockLevel } from '@/modules/inventory/types'
import { listProducts } from '@/modules/products/productsApi'
import { useHiddenCategories } from '@/modules/products/useHiddenCategories'
import { productName } from '@/modules/products/types'
import { byDay, topCuts } from '@/modules/reports/stats'
import { listSales } from '@/modules/sales/salesApi'
import { totals } from '@/modules/sales/types'

/** Lo vendido hoy y los precios del día. */
export function DashboardPage() {
  const { user } = useAuth()
  const sells = can(user?.role, 'sales.manage')
  const day = today()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  // La última semana: de ahí salen también las cifras de hoy.
  const from = daysAgo(6)
  const sales = useQuery({ queryKey: ['sales', from, day], queryFn: () => listSales(from, day), enabled: sells })
  const week = sales.data ?? []
  const best = topCuts(week, data)
  const abonos = useQuery({ queryKey: ['payments', day, day], queryFn: () => listAbonos(day, day), enabled: sells })
  const customers = useQuery({ queryKey: ['customers'], queryFn: listCustomers, enabled: sells })
  const owed = (customers.data ?? []).reduce((total, c) => total + Math.max(c.balance, 0), 0)
  const hidden = useHiddenCategories()
  const active = data.filter((p) => p.active && !hidden.includes(p.category))
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock, enabled: sells })
  const running = stock.data
    ? active
        .map((p) => ({ product: p, left: amount(stock.data[p.id] ?? 0) }))
        .filter((r) => stockLevel(r.left) !== 'ok')
        .sort((a, b) => a.left - b.left)
    : []
  const sum = totals(week.filter((s) => s.date === day), abonos.data)
  const price = (value: number) => (value ? money(value) : '—')

  if (isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (isPending) return <Loading />

  return (
    <div className="space-y-2 sm:space-y-4">
      {sells ? (
        <>
          <HeroBanner label="Vendido hoy" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
          {(sales.isError || abonos.isError || customers.isError) && <Alert>No se pudieron cargar las ventas.</Alert>}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <StatCard label="Efectivo" value={money(sum.cash)} icon="dollar" color="accent" />
            <StatCard label="QR" value={money(sum.qr)} icon="qr" color="primaryDark" />
            <StatCard label="Te deben" value={money(owed)} icon="user" color="accentDark" />
          </div>
        </>
      ) : (
        <HeroBanner label="Hoy" value={active.length} caption="productos disponibles" />
      )}

      {running.length > 0 && (
        <Card title="Por acabarse">
          <ul className="divide-y divide-border">
            {running.map(({ product, left }) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0 truncate font-semibold">{productName(product)}</span>
                <StockTag left={left} unit={product.unit} />
              </li>
            ))}
          </ul>
          <Link to="/app/compras/nueva" className="mt-2 inline-block text-sm font-bold text-primary">
            Registrar compra
          </Link>
        </Card>
      )}

      {sells && best.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:gap-4 xl:grid-cols-2">
          <Card title="Últimos 7 días">
            <BarChart title="Ventas de los últimos 7 días" data={byDay(week, from, day)} format={money} />
          </Card>
          <Card title="Lo más vendido">
            <TopRanking items={best} />
          </Card>
        </div>
      )}

      <Card title="Precios de hoy">
        {active.length ? (
          <table className="w-full text-sm">
            <thead className="text-xs tracking-wide text-muted uppercase">
              <tr>
                <th className="py-2 text-left">Producto</th>
                <th className="py-2 text-right">Menor</th>
                <th className="py-2 text-right">Mayor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {active.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-semibold">{productName(p)}</td>
                  <td className="py-3 text-right font-bold text-primary">{price(p.retail)}</td>
                  <td className="py-3 text-right">{price(p.wholesale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="Sin productos" icon="box" />
        )}
      </Card>
    </div>
  )
}
