import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { IconButton } from '@/components/atoms/IconButton'
import { VoidNote } from '@/components/molecules/VoidNote'
import { Modal } from '@/components/organisms/Modal'
import { money } from '@/lib/money'
import { canShareReceipt, receiptTotal } from '@/lib/receipt'
import { toast } from '@/lib/toast'
import { ProductThumb } from '@/modules/products/ProductThumb'
import type { Product } from '@/modules/products/types'
import type { ReceiptLine } from '@/lib/receipt'
import { getSale } from '@/modules/sales/salesApi'
import type { Sale } from '@/modules/sales/types'
import { downloadBooking, shareBooking } from '../bookingPdf'
import { deliveredAt, deliveryRows } from '../deliveryRows'
import { LateBadge } from '../LateBadge'
import { bookedAt, later, paidAll, priceRule, when, type Booking } from '../types'
import { BookingSummary } from './BookingSummary'

interface Props {
  booking: Booking
  /** Las líneas como se anotaron, para avisar si cambió el precio. */
  before?: ReceiptLine[]
  /** Para las fotos. */
  products: Product[]
  onDeliver: () => void
  /** Pesar (o corregir) una línea. */
  onWeigh: (index: number) => void
  onRemove: (index: number) => void
  /** Agregar o cambiar productos en Vender, sin cobrar. */
  onEdit: () => void
  onVoid: () => void
  onClose: () => void
}

/** Lo que pidió, cuánto dejó y cuánto falta. */
export function BookingDetail({ booking, before, products, onDeliver, onWeigh, onRemove, onEdit, onVoid, onClose }: Props) {
  const { customer, phone, advance, method, status, saleNumber } = booking
  const open = status === 'pending'
  // Ya entregada: lo que se llevó y cómo pagó está en su venta.
  const delivered = status === 'delivered'
  const sale = useQuery({ queryKey: ['sales', 'one', saleNumber], queryFn: () => getSale(saleNumber!), enabled: delivered && !!saleNumber }).data ?? undefined
  const { lines, total } = sale ?? booking
  const next = lines.findIndex((l) => !l.quantity)
  const [busy, setBusy] = useState(false)
  const run = async (action: (b: Booking, s?: Sale) => Promise<void>) => {
    setBusy(true)
    try {
      await action(booking, sale)
    } catch {
      toast.error('No se pudo completar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={customer} icon="calendar" onClose={onClose}>
      <div className="space-y-4">
        <p className="flex items-center justify-between gap-2 text-sm">
          <span className="font-bold text-primary">
            {booking.code && `${booking.code} · `}
            {when(booking)} <LateBadge booking={booking} />
          </span>
          {phone && (
            <a href={`tel:${phone}`} className="inline-flex items-center gap-1 font-semibold">
              <Icon name="phone" /> {phone}
            </a>
          )}
        </p>
        <ul className="divide-y divide-border">
          {lines.map((line, i) => (
            <li key={i} className="flex items-center gap-2">
              <button type="button" disabled={!open} onClick={() => onWeigh(i)} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-left">
              <ProductThumb product={products.find((p) => p.id === line.productId)} />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{line.name}</span>
                <span className="text-xs text-muted">
                  {line.quantity ? `${line.quantity} ${line.unit}` : later(line.unit)} × {money(line.price)}
                </span>
                {open && before?.[i] && before[i].productId === line.productId && before[i].price !== line.price && (
                  <span className="block text-xs font-bold text-warning">
                    Reservó a {money(before[i].price)}, hoy {money(line.price)}
                  </span>
                )}
              </span>
              <span className="shrink-0 font-bold">{line.quantity ? money(receiptTotal([line])) : open ? <span className="text-sm text-primary">Pesar</span> : '—'}</span>
              </button>
              {/* El último no se quita: para eso está Anular. */}
              {open && lines.length > 1 && (
                <IconButton icon="trash" tone="danger" label={`Quitar ${line.name}`} className="border-transparent! bg-transparent! hover:bg-danger/10!" onClick={() => onRemove(i)} />
              )}
            </li>
          ))}
        </ul>
        {sale ? (
          <dl className="space-y-1 rounded-card bg-primary-soft p-3 text-sm">
            {[['Total', money(sale.total)], ...deliveryRows(booking, sale)].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt>{label}</dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          // Entregada sin su venta a mano: no se dice que falta algo.
          !delivered && <BookingSummary total={total} lines={lines} advance={advance} method={method} />
        )}
        {open && <p className={paidAll(booking) ? 'text-center text-xs font-bold text-success' : 'text-center text-xs font-bold text-warning'}>{priceRule(booking)}</p>}
        <p className="text-center text-xs text-muted">
          {delivered ? 'Reservó' : 'Atendido por'} <span className="font-bold">{booking.seller}</span> · {bookedAt(booking)}
          {sale && (
            <span className="block">
              Entregó <span className="font-bold">{sale.seller}</span> · {deliveredAt(sale)}
            </span>
          )}
        </p>
        {(open || sale) && (
          <div className="flex gap-2">
            {canShareReceipt() && (
              <Button variant="secondary" className="flex-1 gap-2" disabled={busy} onClick={() => run(shareBooking)}>
                <Icon name="share" /> Compartir PDF
              </Button>
            )}
            <Button variant="secondary" className="flex-1 gap-2" disabled={busy} onClick={() => run(downloadBooking)}>
              <Icon name="download" /> Descargar
            </Button>
          </div>
        )}
        {status === 'voided' && <VoidNote reason={booking.voidReason} by={booking.voidedBy} />}
        {status === 'delivered' && <p className="text-center text-sm font-bold text-success">Entregada · venta {booking.saleNumber}</p>}
        {status === 'pending' && (
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <Button variant="secondary" className="py-3" onClick={onVoid}>
              Anular
            </Button>
            {next < 0 ? (
              <Button className="gap-2 py-3" onClick={onDeliver}>
                <Icon name="check" /> Entregar
              </Button>
            ) : (
              <Button className="py-3" onClick={() => onWeigh(next)}>
                Pesar
              </Button>
            )}
          </div>
        )}
        {open && (
          <button type="button" onClick={onEdit} className="w-full text-sm font-bold text-primary">
            Agregar o cambiar productos
          </button>
        )}
      </div>
    </Modal>
  )
}
