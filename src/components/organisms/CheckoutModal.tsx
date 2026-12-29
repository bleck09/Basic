import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'
import { checkPayment, paymentMethods, type Payment, type PaymentMethod } from '@/lib/payment'
import { Modal } from './Modal'

const bills = [20, 50, 100, 200]

interface Props {
  total: number
  /** QR del negocio, se muestra cuando algo se paga por QR. */
  qrCode?: ReactNode
  onConfirm: (payment: Payment) => void
  onClose: () => void
}

/** Cobro global: confirma la forma de pago y calcula el cambio antes de registrar. */
export function CheckoutModal({ total, qrCode, onConfirm, onClose }: Props) {
  const [method, setMethod] = useState<PaymentMethod>('Efectivo')
  const [cash, setCash] = useState('')
  const [qr, setQr] = useState('')
  const { ok, error, missing, payment } = checkPayment(method, total, Number(cash), Number(qr))
  // Lo que se debe cubrir con efectivo.
  const due = Math.max(total - (method === 'Mixto' ? Number(qr) : 0), 0)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (ok) onConfirm(payment)
  }

  return (
    <Modal title="Cobrar" icon="dollar" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-center">
          <span className="block text-sm text-muted">Total a cobrar</span>
          <span className="text-4xl font-bold text-primary">{money(total)}</span>
        </p>
        <RadioGroup
          legend="Forma de pago"
          name="method"
          selected={method}
          options={paymentMethods.map((m) => ({ value: m, label: m }))}
          onChange={(e) => setMethod(e.target.value as PaymentMethod)}
        />

        {method !== 'Efectivo' && qrCode}
        {method === 'Mixto' && (
          <FormField label="Pagó por QR">{(field) => <Input {...field} only="decimal" maxLength={9} value={qr} onChange={(e) => setQr(e.target.value)} />}</FormField>
        )}
        {method !== 'QR' && (
          <>
            <FormField label="Efectivo recibido">
              {(field) => <Input {...field} only="decimal" maxLength={9} value={cash} onChange={(e) => setCash(e.target.value)} />}
            </FormField>
            <div className="grid auto-cols-fr grid-flow-col gap-2">
              <Button variant="secondary" onClick={() => setCash(due.toFixed(2))}>
                Exacto
              </Button>
              {bills
                .filter((bill) => bill > due)
                .slice(0, 3)
                .map((bill) => (
                  <Button key={bill} variant="secondary" onClick={() => setCash(String(bill))}>
                    {bill}
                  </Button>
                ))}
            </div>
          </>
        )}

        <p className={cn('flex items-center justify-between rounded-control p-3 font-bold', ok ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger')}>
          <span>{error ?? (!ok ? 'Falta' : method === 'QR' ? 'Verifica que llegó el pago' : 'Cambio')}</span>
          {!error && <span className="text-xl">{money(ok ? (method === 'QR' ? total : payment.change) : missing)}</span>}
        </p>

        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" className="gap-2" disabled={!ok}>
            <Icon name="check" /> Confirmar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
