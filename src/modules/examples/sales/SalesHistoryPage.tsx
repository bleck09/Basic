import { useState } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { ComboBox } from '@/components/molecules/ComboBox'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { DataTable } from '@/components/organisms/DataTable'
import type { CardInfo } from '@/components/organisms/dataTypes'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { receiptTotal, type Receipt } from '@/lib/receipt'
import { sales } from './data'

const items = (sale: Receipt) => sale.lines.map((l) => `${l.quantity} ${l.name}`).join(', ')

const saleCard = (sale: Receipt): CardInfo => ({
  title: `Venta ${sale.number}`,
  icon: 'cart',
  subtitle: `${sale.customer} · ${sale.seller}`,
  value: money(receiptTotal(sale.lines)),
  tags: [
    <Badge key="payment" solid>
      {sale.payment}
    </Badge>,
  ],
  stats: [
    { icon: 'dollar', label: 'Total', value: money(receiptTotal(sale.lines)) },
    { icon: 'user', label: 'Vendedor', value: sale.seller },
  ],
  details: [
    { icon: 'user', text: sale.customer },
    { icon: 'cart', text: items(sale) },
    { icon: 'calendar', text: shortDate(sale.date) },
  ],
})

export function SalesHistoryPage() {
  const [seller, setSeller] = useState('')
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const sellers = [...new Set(sales.map((s) => s.seller))]
  const rows = sales.filter((s) => !seller || s.seller === seller)

  return (
    <div className="space-y-4">
      <HeroBanner label="Total vendido" value={money(rows.reduce((total, s) => total + receiptTotal(s.lines), 0))} caption={seller || 'Todos los vendedores'} />

      <DataTable
        title="Ventas"
        rows={rows}
        rowKey={(s) => s.number}
        columns={[
          { header: 'Fecha', value: (s) => shortDate(s.date) },
          { header: 'Vendedor', value: (s) => s.seller },
          { header: 'Cliente', value: (s) => s.customer },
          { header: 'Productos', value: items },
          { header: 'Pago', value: (s) => s.payment },
          { header: 'Total', value: (s) => money(receiptTotal(s.lines)) },
        ]}
        card={saleCard}
        cardHeader="Venta"
        actions={(sale) => [{ label: 'Comprobante', icon: 'printer', onClick: () => setReceipt(sale) }]}
        exportName="Ventas"
        searchPlaceholder="Buscar venta"
        filters={
          <ComboBox
            variant="pill"
            icon="user"
            aria-label="Filtrar por vendedor"
            searchPlaceholder="Buscar vendedor"
            value={seller}
            onChange={setSeller}
            options={[{ value: '', label: 'Todos los vendedores' }, ...sellers.map((name) => ({ value: name, label: name }))]}
          />
        }
      />

      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
