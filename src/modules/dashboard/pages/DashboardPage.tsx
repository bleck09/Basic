import { useQuery } from '@tanstack/react-query'
import { Alert } from '@/components/atoms/Alert'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { StatCard } from '@/components/molecules/StatCard'
import { can } from '@/config/permissions'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { useAuth } from '@/modules/auth/useAuth'
import { listProducts } from '@/modules/products/productsApi'
import { listSales } from '@/modules/sales/salesApi'
import { totals } from '@/modules/sales/types'

/** Lo vendido hoy y los precios del día. */
export function DashboardPage() {
  const { user } = useAuth()
  const sells = can(user?.role, 'sales.manage')
  const day = today()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const sales = useQuery({ queryKey: ['sales', day, day], queryFn: () => listSales(day, day), enabled: sells })
  const active = data.filter((p) => p.active)
  const sum = totals(sales.data ?? [])
  const price = (value: number) => (value ? money(value) : '—')

  if (isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (isPending) return <Loading />

  return (
    <div className="space-y-2 sm:space-y-4">
      {sells ? (
        <>
          <HeroBanner label="Vendido hoy" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
          {sales.isError && <Alert>No se pudieron cargar las ventas.</Alert>}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <StatCard label="Efectivo" value={money(sum.cash)} icon="dollar" color="accent" />
            <StatCard label="QR" value={money(sum.qr)} icon="qr" color="primaryDark" />
          </div>
        </>
      ) : (
        <HeroBanner label="Hoy" value={active.length} caption="productos disponibles" />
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
                  <td className="py-3 font-semibold">{p.name}</td>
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
