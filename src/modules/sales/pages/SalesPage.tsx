import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Badge } from '@/components/atoms/Badge'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { DataTable } from '@/components/organisms/DataTable'
import type { CardInfo } from '@/components/organisms/dataTypes'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { shortDate, today } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { listSales, voidSale } from '../salesApi'
import { rebate, totals, type Sale } from '../types'

const items = (sale: Sale) => sale.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ')

const card = (sale: Sale): CardInfo => ({
  title: `Venta ${sale.number}`,
  icon: 'cart',
  subtitle: `${sale.customer} · ${sale.payment}`,
  value: money(sale.total),
  badge: sale.voided ? <Badge tone="danger">Anulada</Badge> : undefined,
  tags: sale.voided
    ? [
        <Badge key="voided" tone="danger">
          Anulada
        </Badge>,
      ]
    : undefined,
  stats: [
    { icon: 'dollar', label: 'Total', value: money(sale.total) },
    { icon: 'user', label: 'Vendedor', value: sale.seller },
  ],
  details: [
    { icon: 'cart', text: items(sale) },
    ...(rebate(sale) > 0 ? [{ icon: 'tag' as const, text: `Rebaja ${money(rebate(sale))}` }] : []),
    { icon: 'calendar', text: `${shortDate(sale.date)} · ${sale.payment}` },
  ],
})

export function SalesPage() {
  const day = today()
  const [range, setRange] = useState<DateRange>({ from: day, to: day })
  const [receipt, setReceipt] = useState<Sale | null>(null)
  const [voiding, setVoiding] = useState<Sale | null>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['sales', range.from, range.to], queryFn: () => listSales(range.from, range.to), placeholderData: keepPreviousData })
  const sum = totals(data)
  const cancel = useMutation({
    mutationFn: (sale: Sale) => voidSale(sale.number),
    onSuccess: () => {
      toast.success('Venta anulada')
      setVoiding(null)
      void client.invalidateQueries({ queryKey: ['stock'] })
      return client.invalidateQueries({ queryKey: ['sales'] })
    },
  })

  return (
    <div className="space-y-4">
      <HeroBanner label="Vendido" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
      <DateRangePicker value={range} onChange={setRange} />

      {isError ? (
        <Alert>No se pudieron cargar las ventas.</Alert>
      ) : isPending ? (
        <Loading />
      ) : !data.length ? (
        <EmptyState title="Sin ventas" icon="cart" />
      ) : (
        <DataTable
          title="Ventas"
          rows={data}
          rowKey={(s) => s.number}
          columns={[
            { header: 'Fecha', value: (s) => shortDate(s.date) },
            { header: 'Vendedor', value: (s) => s.seller },
            { header: 'Cliente', value: (s) => s.customer },
            { header: 'Productos', value: items },
            { header: 'Pago', value: (s) => s.payment },
            { header: 'Rebaja', value: (s) => (rebate(s) > 0 ? money(rebate(s)) : '—') },
            { header: 'Total', value: (s) => money(s.total) },
            { header: 'Estado', value: (s) => (s.voided ? 'Anulada' : 'Cobrada') },
          ]}
          card={card}
          cardHeader="Venta"
          // Una venta anulada ya no tiene comprobante.
          actions={(sale) =>
            sale.voided
              ? []
              : [
                  { label: 'Comprobante', icon: 'printer', onClick: () => setReceipt(sale) },
                  { label: 'Anular', icon: 'trash', tone: 'danger', onClick: () => setVoiding(sale) },
                ]
          }
          exportName="Ventas"
          searchPlaceholder="Buscar venta"
        />
      )}

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
      {voiding && (
        <ConfirmDialog
          title="¿Anular venta?"
          message={`Venta ${voiding.number} · ${money(voiding.total)}`}
          confirmLabel="Anular"
          busy={cancel.isPending}
          error={cancel.error?.message}
          onConfirm={() => cancel.mutate(voiding)}
          onClose={() => setVoiding(null)}
        />
      )}
    </div>
  )
}
