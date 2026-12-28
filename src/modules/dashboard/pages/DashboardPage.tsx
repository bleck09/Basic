import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Card } from '@/components/molecules/Card'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { StatCard } from '@/components/molecules/StatCard'
import { BarChart } from '@/components/organisms/BarChart'
import { DonutChart } from '@/components/organisms/DonutChart'
import { TopRanking } from '@/components/organisms/TopRanking'
import { can } from '@/config/permissions'
import { money } from '@/lib/money'
import { useAuth } from '@/modules/auth/useAuth'
import { salesByCategory, salesByDay, summary, topProducts } from '../sampleData'

export function DashboardPage() {
  const { user } = useAuth()
  const seesSales = can(user?.role, 'sales.view')
  const [range, setRange] = useState<DateRange>({ from: '', to: '' })
  const days = salesByDay.filter((d) => (!range.from || d.date >= range.from) && (!range.to || d.date <= range.to))

  return (
    <div className="space-y-2 sm:space-y-4">
      <HeroBanner
        label={seesSales ? 'Vendido' : 'Mis pedidos'}
        value={seesSales ? money(summary.sold) : summary.myOrders}
        caption={seesSales ? `${summary.sales} ventas` : undefined}
      >
        <Badge solid tone="muted">
          Datos de ejemplo
        </Badge>
      </HeroBanner>

      {seesSales && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <StatCard label="Costo" value={money(summary.cost)} icon="tag" color="primaryDark" />
            <StatCard label="Ganancia" value={money(summary.profit)} icon="trend" color="accent" />
            <StatCard label="Gastos" value={money(summary.expenses)} icon="file" color="blend" />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <StatCard label="Efectivo" value={money(summary.cash)} icon="dollar" color="accentDark" />
            <StatCard label="QR" value={money(summary.qr)} icon="qr" color="primary" />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title="Ventas por día">
            <DateRangePicker value={range} onChange={setRange} />
            {days.length ? (
              <BarChart title="Ventas por día" data={days} format={money} />
            ) : (
              <EmptyState title="Sin ventas" icon="chart" />
            )}
          </Card>
          <Card title="Por categoría">
            <DonutChart title="Ventas por categoría" data={salesByCategory} />
          </Card>
          </div>
        </>
      )}

      <Card title={seesSales ? 'Lo más vendido' : 'Lo más pedido'}>
        <TopRanking items={seesSales ? topProducts : topProducts.map((p) => ({ ...p, value: '' }))} />
      </Card>
    </div>
  )
}
