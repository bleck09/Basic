import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Icon } from '@/components/atoms/Icon'
import { VoidNote } from '@/components/molecules/VoidNote'
import { Modal } from '@/components/organisms/Modal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { ProductThumb } from '@/modules/products/ProductThumb'
import type { Product } from '@/modules/products/types'
import { paymentRows, receiptTotal } from '@/lib/receipt'
import { rebate, saleHour, type Sale } from '../types'
import { useBookingHistory } from '../useBookingHistory'

interface Props {
  sale: Sale
  products: Product[]
  onReceipt: () => void
  onVoid: () => void
  onClose: () => void
}

/** Todo lo de una venta; desde aquí se saca el comprobante o se anula. */
export function SaleDetail({ sale: saved, products, onReceipt, onVoid, onClose }: Props) {
  const sale = useBookingHistory(saved)!
  const rows: [string, string][] = [['Cliente', sale.customer], ...(sale.document ? [['NIT o CI', sale.document] as [string, string]] : []), ['Atendió', sale.seller], ['Pago', sale.payment], ...paymentRows(sale)]
  return (
    <Modal title={`Venta ${sale.number}`} icon="cart" onClose={onClose}>
      <div className="space-y-4">
        <p className="flex items-center justify-between text-sm text-muted">
          {shortDate(sale.date)} · {saleHour(sale)}
          {sale.voided && <Badge tone="danger">Anulada</Badge>}
        </p>
        <VoidNote reason={sale.voidReason} by={sale.voidedBy} />
        <ul className="divide-y divide-border">
          {sale.lines.map((l, i) => (
            <li key={i} className="flex items-center gap-3 py-2">
              <ProductThumb product={products.find((p) => p.id === l.productId)} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{l.name}</span>
                <span className="text-xs text-muted">
                  {l.quantity} {l.unit} × {money(l.price)}
                </span>
              </span>
              <span className="shrink-0 font-bold">{money(receiptTotal([l]))}</span>
            </li>
          ))}
        </ul>
        {rebate(sale) > 0 && <p className="text-right text-sm font-bold text-success">Rebaja {money(rebate(sale))}</p>}
        <p className="flex justify-between border-t border-border pt-3 text-2xl font-bold text-primary">
          <span>Total</span>
          <span>{money(sale.total)}</span>
        </p>
        <dl className="space-y-1 rounded-control border border-border bg-bg p-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {/* Una venta anulada ya no tiene comprobante. */}
        {!sale.voided && (
          <ButtonGroup end>
            <Button variant="secondary" className="text-danger!" onClick={onVoid}>
              Anular
            </Button>
            <Button className="gap-2" onClick={onReceipt}>
              <Icon name="printer" /> Comprobante
            </Button>
          </ButtonGroup>
        )}
      </div>
    </Modal>
  )
}
