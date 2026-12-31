import type { ReactNode } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { RecordList } from '@/components/organisms/RecordList'
import { shortDate } from '@/lib/dates'
import type { TableData } from '@/lib/exportTable'
import { money } from '@/lib/money'
import { ProductThumb } from '@/modules/products/ProductThumb'
import type { Product } from '@/modules/products/types'
import { rebate, saleHour, saleItems, type Sale } from '../types'

const exportData = (sales: Sale[]): TableData => ({
  title: 'Ventas',
  headers: ['Venta', 'Fecha', 'Hora', 'Vendedor', 'Cliente', 'Productos', 'Pago', 'Rebaja', 'Total', 'Estado', 'Motivo'],
  rows: sales.map((s) => [s.number, shortDate(s.date), saleHour(s), s.seller, s.customer, saleItems(s), s.payment, rebate(s) > 0 ? money(rebate(s)) : '—', money(s.total), s.voided ? 'Anulada' : 'Cobrada', s.voidReason ?? '']),
})

export function SaleList({ sales, products, onOpen, header, status }: { sales: Sale[]; products: Product[]; onOpen: (sale: Sale) => void; header?: ReactNode; status?: ReactNode }) {
  return (
    <RecordList
      items={sales}
      tabs={['Cobradas', 'Anuladas']}
      noun="venta"
      exportData={exportData}
      onOpen={onOpen}
      header={header}
      status={status}
      row={(s) => ({
        key: s.number,
        thumb: <ProductThumb product={products.find((p) => p.id === s.lines[0]?.productId)} />,
        more: s.lines.length - 1,
        title: s.number,
        subtitle: `${shortDate(s.date)} · ${saleHour(s)}`,
        note: s.voidReason,
        badge: <Badge tone={s.voided ? 'danger' : 'primary'}>{s.payment}</Badge>,
        amount: money(s.total),
        voided: s.voided,
        search: `${s.number} ${s.customer} ${s.seller} ${s.payment} ${saleItems(s)}`,
      })}
    />
  )
}
