import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Card } from '@/components/molecules/Card'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { StatCard } from '@/components/molecules/StatCard'
import { BarChart } from '@/components/organisms/BarChart'
import { DonutChart } from '@/components/organisms/DonutChart'
import { TopRanking } from '@/components/organisms/TopRanking'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { listPurchases } from '@/modules/inventory/purchasesApi'
import { listSales } from '@/modules/sales/salesApi'
import { totals } from '@/modules/sales/types'
import { listClosings } from '../closingsApi'
import { byDay, topCuts } from '../stats'

export function ReportsPage() {
  const [range, setRange] = useState<DateRange>(() => ({ from: `${today().slice(0, 7)}-01`, to: today() }))
  const sales = useQuery({ queryKey: ['sales', range.from, range.to], queryFn: () => listSales(range.from, range.to) })
  const purchases = useQuery({ queryKey: ['purchases'], queryFn: listPurchases })
  const closings = useQuery({ queryKey: ['closings'], queryFn: listClosings })
  const inRange = (date: string) => (!range.from || date >= range.from) && (!range.to || date <= range.to)

  if (sales.isError || purchases.isError || closings.isError) return <Alert>No se pudieron cargar los reportes.</Alert>
  if (sales.isPending || purchases.isPending || closings.isPending) return <Loading />

  const valid = sales.data.filter((s) => !s.voided)
  const sum = totals(valid)
  const periodPurchases = purchases.data.filter((p) => !p.voided && inRange(p.date))
  const bought = periodPurchases.reduce((total, p) => total + p.total, 0)
  // Solo los cortes que se anotaron con su precio.
  const costly = topCuts(periodPurchases.map((p) => ({ ...p, lines: p.lines.filter((l) => l.total) })))
  const spent = closings.data.filter((c) => inRange(c.date)).reduce((total, c) => total + c.out, 0)
  const methods = ['Efectivo', 'QR', 'Mixto', 'Fiado']
    .map((label) => ({ label, value: totals(valid.filter((s) => s.payment === label)).total }))
    .filter((m) => m.value > 0)

  return (
    <div className="space-y-4">
      <HeroBanner label="Vendido" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
      <DateRangePicker value={range} onChange={setRange} />

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="Compras" value={money(bought)} icon="bag" color="primaryDark" />
        <StatCard label="Gastos" value={money(spent)} icon="file" color="accentDark" />
        <StatCard label="Queda" value={money(sum.total - bought - spent)} icon="trend" color="accent" />
      </div>

      {!valid.length ? (
        <EmptyState title="Sin ventas" icon="chart" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card title="Ventas por día">
              <BarChart title="Ventas por día" data={byDay(valid)} format={money} />
            </Card>
            <Card title="Forma de pago">
              <DonutChart title="Ventas por forma de pago" data={methods} />
            </Card>
          </div>
          <Card title="Lo más vendido">
            <TopRanking items={topCuts(valid)} />
          </Card>
        </>
      )}

      {costly.length > 0 && (
        <Card title="En qué gastas más">
          <TopRanking items={costly} />
        </Card>
      )}
    </div>
  )
}
