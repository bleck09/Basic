import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Card } from '@/components/molecules/Card'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { StatCard } from '@/components/molecules/StatCard'
import { BarChart } from '@/components/organisms/BarChart'
import { TopRanking } from '@/components/organisms/TopRanking'
import { can } from '@/config/permissions'
import { money } from '@/lib/money'
import { useAuth } from '@/modules/auth/useAuth'
import { salesByDay, summary, topProducts } from '../sampleData'

export function DashboardPage() {
  const { user } = useAuth()
  const seesSales = can(user?.role, 'sales.view')
  const [range, setRange] = useState<DateRange>({ from: '', to: '' })
  const days = salesByDay.filter((d) => (!range.from || d.date >= range.from) && (!range.to || d.date <= range.to))

  return (
    <div className="space-y-4">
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
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="Costo" value={money(summary.cost)} icon="tag" color="primaryDark" />
            <StatCard label="Ganancia" value={money(summary.profit)} icon="trend" color="accent" />
            <StatCard label="Gastos" value={money(summary.expenses)} icon="file" color="blend" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label="Efectivo" value={money(summary.cash)} icon="dollar" color="accentDark" />
            <StatCard label="QR" value={money(summary.qr)} icon="qr" color="primary" />
          </div>
          <Card title="Ventas por día">
            <DateRangePicker value={range} onChange={setRange} />
            {days.length ? (
              <BarChart title="Ventas por día" data={days} format={money} />
            ) : (
              <p className="py-8 text-center text-muted">Sin ventas</p>
            )}
          </Card>
        </>
      )}

      <Card title={seesSales ? 'Lo más vendido' : 'Lo más pedido'}>
        <TopRanking items={seesSales ? topProducts : topProducts.map((p) => ({ ...p, value: '' }))} />
      </Card>
    </div>
  )
}
