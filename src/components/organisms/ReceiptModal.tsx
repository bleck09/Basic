import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { useState } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { appConfig } from '@/config/app'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import { amountDue, canShareReceipt, downloadReceipt, paymentRows, printReceipt, receiptTotal, shareReceipt, type Receipt } from '@/lib/receipt'
import { toast } from '@/lib/toast'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { Modal } from './Modal'

/** Vista del comprobante, con imprimir y descargar. */
export function ReceiptModal({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  // Imprimir desde la página solo funciona bien en computadora.
  const isDesktop = useIsDesktop()

  const run = async (action: (receipt: Receipt) => Promise<void>) => {
    setBusy(true)
    try {
      await action(receipt)
    } catch {
      toast.error('No se pudo completar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={`Nota de venta ${receipt.number}`} icon="printer" onClose={onClose}>
      <div className="space-y-3 rounded-card border border-border p-4 text-sm">
        <div className="flex items-center gap-3 border-b border-border pb-3">
          <img src={appConfig.fullLogoLight} alt={appConfig.name} className="w-40" />
          <div className="ml-auto">
            <p className="text-xs text-muted">{shortDate(receipt.date)}</p>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
          <dt className="text-muted">Cliente</dt>
          <dd className="text-right">{receipt.customer}</dd>
          {receipt.document && (
            <>
              <dt className="text-muted">NIT/CI</dt>
              <dd className="text-right">{receipt.document}</dd>
            </>
          )}
          <dt className="text-muted">Vendedor</dt>
          <dd className="text-right font-bold">{receipt.seller}</dd>
          <dt className="text-muted">Pago</dt>
          <dd className="text-right">{receipt.payment}</dd>
        </dl>
        <ul className="space-y-1 border-y border-dashed border-border py-3">
          {receipt.lines.map((line, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span>
                {line.quantity} {line.unit} × {line.name}
              </span>
              <span>{money(receiptTotal([line]))}</span>
            </li>
          ))}
        </ul>
        {!!receipt.discount && (
          <p className="flex justify-between">
            <span className="text-muted">Rebaja</span>
            <span>− {money(receipt.discount)}</span>
          </p>
        )}
        <p className="flex justify-between text-lg font-bold text-primary">
          <span>Total</span>
          <span>{money(amountDue(receipt))}</span>
        </p>
        {paymentRows(receipt).map(([label, value]) => (
          <p key={label} className="flex justify-between">
            <span className="text-muted">{label}</span>
            <span>{value}</span>
          </p>
        ))}
      </div>

      <ButtonGroup end className="mt-4">
        {!isDesktop && canShareReceipt() && (
          <Button className="gap-2" disabled={busy} onClick={() => run(shareReceipt)}>
            <Icon name="share" /> Compartir
          </Button>
        )}
        <Button variant="secondary" className="gap-2" disabled={busy} onClick={() => run(downloadReceipt)}>
          <Icon name="download" /> PDF
        </Button>
        {isDesktop && (
          <Button className="gap-2" disabled={busy} onClick={() => run(printReceipt)}>
            <Icon name="printer" /> Imprimir
          </Button>
        )}
      </ButtonGroup>
    </Modal>
  )
}
