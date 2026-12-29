import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Modal } from '@/components/organisms/Modal'
import { shortDate } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Purchase } from '../types'

interface Props {
  purchase: Purchase
  onEdit: () => void
  onVoid: () => void
  onClose: () => void
}

/** Qué entró en una compra; desde aquí se corrige o se anula. */
export function PurchaseDetail({ purchase, onEdit, onVoid, onClose }: Props) {
  // Solo se sabe la rebaja del total si todos los cortes tienen su monto.
  const sum = purchase.lines.every((l) => l.total) ? purchase.lines.reduce((total, l) => total + (l.total ?? 0), 0) : 0
  const off = Math.round((sum - purchase.total) * 100) / 100
  return (
    <Modal title={purchase.supplier} icon="bag" onClose={onClose}>
      <div className="space-y-4">
        <p className="flex items-center justify-between text-sm text-muted">
          {shortDate(purchase.date)}
          {purchase.voided && <Badge tone="danger">Anulada</Badge>}
        </p>
        <ul className="divide-y divide-border">
          {purchase.lines.map((l) => (
            <li key={l.productId ?? l.name} className="flex justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate font-semibold">{l.name}</span>
                <span className="text-xs text-muted">
                  {l.quantity} {l.unit}
                  {l.price ? ` × ${money(l.price)}` : ''}
                </span>
                {l.list && l.total ? <span className="block text-xs font-bold text-success">Rebaja {money(l.list - l.total)}</span> : null}
              </span>
              <span className="shrink-0 font-bold">{l.total ? money(l.total) : ''}</span>
            </li>
          ))}
        </ul>
        {off > 0 && <p className="text-right text-sm font-bold text-success">Rebaja al total {money(off)}</p>}
        <p className="flex justify-between border-t border-border pt-3 text-2xl font-bold text-primary">
          <span>Pagado</span>
          <span>{money(purchase.total)}</span>
        </p>
        {!purchase.voided && (
          <ButtonGroup end>
            <Button variant="secondary" className="text-danger!" onClick={onVoid}>
              Anular
            </Button>
            <Button onClick={onEdit}>Editar</Button>
          </ButtonGroup>
        )}
      </div>
    </Modal>
  )
}
