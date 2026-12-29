import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FROM_LIST, useBackTo } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { buttonStyles } from '@/components/atoms/buttonStyles'
import { Icon } from '@/components/atoms/Icon'
import { Card } from '@/components/molecules/Card'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { Dropdown } from '@/components/molecules/Dropdown'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { PageHeader } from '@/components/molecules/PageHeader'
import { BarChart } from '@/components/organisms/BarChart'
import { DonutChart } from '@/components/organisms/DonutChart'
import { TopRanking } from '@/components/organisms/TopRanking'
import { cn } from '@/lib/cn'
import { shortDate, today } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { listAbonos } from '@/modules/credits/creditsApi'
import { listLosses } from '@/modules/inventory/lossesApi'
import { listPurchases } from '@/modules/inventory/purchasesApi'
import { listProducts } from '@/modules/products/productsApi'
import { listSales } from '@/modules/sales/salesApi'
import { totals } from '@/modules/sales/types'
import { listClosings } from '../closingsApi'
import { dayByDay } from '../dayReport'
import { downloadReport, type ReportData, type ReportKind } from '../reportPdf'
import { byDay, lossByCut, topCuts } from '../stats'
import { Details } from './Details'
import { PriceHistory } from './PriceHistory'
import { Balance } from './Figures'

const kinds: { value: ReportKind; label: string }[] = [
  { value: 'all', label: 'Gráficos y tablas' },
  { value: 'charts', label: 'Solo gráficos' },
  { value: 'tables', label: 'Solo tablas' },
  { value: 'days', label: 'Día por día' },
]

export function ReportsPage() {
  const [range, setRange] = useState<DateRange>(() => ({ from: `${today().slice(0, 7)}-01`, to: today() }))
  // Con un solo día tocado, el periodo es ese día (no "desde ahí en adelante").
  const until = range.to || range.from
  const sales = useQuery({ queryKey: ['sales', range.from, until], queryFn: () => listSales(range.from, until), placeholderData: keepPreviousData })
  const purchases = useQuery({ queryKey: ['purchases'], queryFn: listPurchases })
  const closings = useQuery({ queryKey: ['closings'], queryFn: listClosings })
  // Si las mermas fallan (reglas sin publicar), el resto del reporte sigue.
  const losses = useQuery({ queryKey: ['losses'], queryFn: listLosses })
  // Solo para las fotos; si fallan, el reporte se ve igual.
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts }).data ?? []
  // El detalle va en la dirección: así "atrás" regresa al resumen y el inicio puede abrirlo directo.
  const [params, setParams] = useSearchParams()
  const detail = params.get('ver') === 'detalle'
  const back = useBackTo('/app/reportes')
  const inRange = (date: string) => (!range.from || date >= range.from) && (!until || date <= until)

  if (sales.isError || purchases.isError || closings.isError) return <Alert>No se pudieron cargar los reportes.</Alert>
  if (sales.isPending || purchases.isPending || closings.isPending) return <Loading />

  const valid = sales.data.filter((s) => !s.voided)
  const sum = totals(valid)
  const periodPurchases = purchases.data.filter((p) => !p.voided && inRange(p.date))
  const bought = periodPurchases.reduce((total, p) => total + p.total, 0)
  // Solo los cortes que se anotaron con su precio.
  const costly = topCuts(periodPurchases.map((p) => ({ ...p, lines: p.lines.filter((l) => l.total) })), products)
  const spent = closings.data.filter((c) => inRange(c.date)).reduce((total, c) => total + c.out, 0)
  const periodLosses = (losses.data ?? []).filter((l) => !l.voided && inRange(l.date))
  const lost = periodLosses.reduce((total, l) => total + l.value, 0)
  const wasted = lossByCut(periodLosses, products)
  const methods = ['Efectivo', 'QR', 'Mixto', 'Fiado']
    .map((label) => ({ label, value: totals(valid.filter((s) => s.payment === label)).total }))
    .filter((m) => m.value > 0)

  /** Lo que va al PDF; se arma al pedirlo. */
  const report = (): ReportData => {
    const shownClosings = closings.data.filter((c) => inRange(c.date))
    const dates = [...new Set([...valid, ...periodPurchases, ...shownClosings].map((x) => x.date))].sort()
    const cash = totals(valid)
    const fiado = (list: typeof valid) => totals(list.filter((s) => s.payment === 'Fiado')).total
    const sold = topCuts(valid)
    return {
      from: range.from,
      to: until,
      summary: [
        ['Vendido', money(sum.total)],
        ['Ventas', String(sum.count)],
        ['Cobrado en efectivo', money(cash.cash)],
        ['Cobrado por QR', money(cash.qr)],
        ['Fiado', money(fiado(valid))],
        ['Compras', money(bought)],
        ['Gastos', money(spent)],
        ['Queda', money(sum.total - bought - spent)],
        ['Merma (a precio de venta)', money(lost)],
      ],
      daily: byDay(valid),
      payments: methods,
      sold,
      bought: costly,
      tables: [
        {
          title: 'Por día',
          head: ['Fecha', 'Ventas', 'Efectivo', 'QR', 'Fiado', 'Vendido', 'Compras', 'Gastos', 'Queda'],
          body: dates.map((date) => {
            const day = totals(valid.filter((s) => s.date === date))
            const buys = periodPurchases.filter((p) => p.date === date).reduce((total, p) => total + p.total, 0)
            const out = shownClosings.filter((c) => c.date === date).reduce((total, c) => total + c.out, 0)
            return [shortDate(date), String(day.count), money(day.cash), money(day.qr), money(fiado(valid.filter((s) => s.date === date))), money(day.total), money(buys), money(out), money(day.total - buys - out)]
          }),
        },
        {
          title: 'Ventas',
          head: ['Fecha', 'Hora', 'N°', 'Cliente', 'Productos', 'Pago', 'Total', 'Vendedor'],
          body: [...valid]
            .sort((a, b) => a.createdAt - b.createdAt)
            .map((s) => [
              shortDate(s.date),
              new Date(s.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }),
              s.number,
              s.customer,
              s.lines.map((l) => `${l.quantity} ${l.unit ?? ''} ${l.name}`).join(', '),
              s.payment,
              money(s.total),
              s.seller,
            ]),
        },
        { title: 'Productos vendidos', head: ['Producto', 'Cantidad', 'Vendido'], body: sold.map((c) => [c.name, c.detail, c.value]) },
        {
          title: 'Mermas',
          head: ['Fecha', 'Producto', 'Cantidad', 'Motivo', 'Valor', 'Anotó'],
          body: periodLosses.map((l) => [shortDate(l.date), l.name, `${l.quantity} ${l.unit}`, l.reason, money(l.value), l.seller]),
        },
        {
          title: 'Compras',
          head: ['Fecha', 'Proveedor', 'Productos', 'Pagado'],
          body: periodPurchases.map((p) => [shortDate(p.date), p.supplier, p.lines.map((l) => `${l.quantity} ${l.unit ?? ''} ${l.name}`).join(', '), money(p.total)]),
        },
      ],
    }
  }
  const download = async (kind: ReportKind) => {
    try {
      let data = report()
      if (kind === 'days') {
        const abonos = await listAbonos(range.from || '0000', until || '9999')
        data = { ...data, days: dayByDay({ from: range.from, to: until, sales: valid, purchases: periodPurchases, closings: closings.data, abonos, losses: periodLosses }) }
      }
      await downloadReport(data, kind)
      toast.success('Archivo descargado')
    } catch {
      toast.error('No se pudo descargar')
    }
  }

  return (
    <div className="space-y-4">
      {detail ? (
        <PageHeader title="Detalle" subtitle={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} onBack={back} />
      ) : (
        <HeroBanner label="Vendido" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
      )}
      <div className="flex items-center justify-between gap-2">
        <DateRangePicker value={range} onChange={setRange} />
        <Dropdown label="Descargar PDF" trigger={<><Icon name="download" /> PDF</>} triggerClassName={cn(buttonStyles('secondary'), 'gap-2 rounded-full')}>
          {(close) =>
            kinds.map((k) => (
              <button
                key={k.value}
                type="button"
                className="flex w-full items-center gap-3 rounded-control px-3 py-2 text-left text-sm font-semibold hover:bg-primary-soft"
                onClick={() => {
                  close()
                  void download(k.value)
                }}
              >
                <Icon name="download" className="size-4 text-primary" /> {k.label}
              </button>
            ))
          }
        </Dropdown>
      </div>

      {detail ? (
        <Details sales={valid} purchases={periodPurchases} closings={closings.data.filter((c) => inRange(c.date))} products={products} />
      ) : (
        <>
      <Balance bought={bought} spent={spent} left={sum.total - bought - spent} />

      {/* Mientras llegan las nuevas fechas, solo esta parte se ve atenuada. */}
      <div aria-busy={sales.isPlaceholderData} className={cn('space-y-4 transition-opacity', sales.isPlaceholderData && 'opacity-50')}>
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
            <TopRanking items={topCuts(valid, products)} />
            <Button variant="secondary" className="mt-3 w-full rounded-full!" onClick={() => setParams({ ver: 'detalle' }, { state: FROM_LIST.state })}>
              Ver detalles
            </Button>
          </Card>
        </>
      )}

      <PriceHistory products={products} purchases={purchases.data} from={range.from} to={until} first={topCuts(valid)[0]?.name} />

      {wasted.length > 0 && (
        <Card title={`Merma · ${money(lost)}`}>
          <TopRanking items={wasted} />
        </Card>
      )}

      {costly.length > 0 && (
        <Card title="En qué gastas más">
          <TopRanking items={costly} />
        </Card>
      )}
      </div>
        </>
      )}
    </div>
  )
}
