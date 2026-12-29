import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { ComboBox } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { Modal } from '@/components/organisms/Modal'
import { money } from '@/lib/money'
import { PayQr } from '@/modules/business/PayQr'
import { listCustomers, saveCustomer } from '@/modules/credits/creditsApi'
import { cents, payMethods, type PayMethod } from '@/modules/credits/types'

export interface Credit {
  customerId: string
  customer: string
  /** Lo que entrega en este momento. */
  paid: number
  method: PayMethod
}

/** A quién se le fía y cuánto deja pagado. */
export function CreditModal({ total, onConfirm, onClose }: { total: number; onConfirm: (credit: Credit) => void; onClose: () => void }) {
  const client = useQueryClient()
  const { data = [] } = useQuery({ queryKey: ['customers'], queryFn: listCustomers })
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [text, setText] = useState('')
  const [method, setMethod] = useState<PayMethod>('Efectivo')
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const paid = cents(Number(text))
  const tooMuch = paid >= total

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    const found = data.find((c) => c.id === id)
    const customer = found?.name ?? name.trim()
    if (!customer || tooMuch) return
    setBusy(true)
    try {
      // Si es nuevo, primero se registra.
      const customerId = found?.id ?? (await saveCustomer({ id: '', name: customer, phone }))
      void client.invalidateQueries({ queryKey: ['customers'] })
      onConfirm({ customerId, customer, paid, method })
    } catch (error) {
      setFailed((error as Error).message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Fiar" icon="user" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Cliente" icon="user">
          {(field) => <ComboBox {...field} value={id} onChange={setId} options={[{ value: '', label: 'Cliente nuevo' }, ...data.map((c) => ({ value: c.id, label: c.name }))]} />}
        </FormField>
        {!id && (
          <>
            <FormField label="Nombre" icon="user" required error={tried && !name.trim() ? 'Escribe el nombre' : undefined}>
              {(field) => <Input {...field} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
            </FormField>
            <FormField label="Celular" icon="phone">
              {(field) => <Input {...field} only="number" maxLength={15} value={phone} onChange={(e) => setPhone(e.target.value)} />}
            </FormField>
          </>
        )}
        <FormField label="Paga ahora (opcional)" error={tooMuch ? 'Para pagar todo usa Cobrar' : undefined}>
          {(field) => <Input {...field} only="decimal" maxLength={9} value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
        {paid > 0 && (
          <RadioGroup legend="Forma de pago" name="down" selected={method} options={payMethods.map((m) => ({ value: m, label: m }))} onChange={(e) => setMethod(e.target.value as PayMethod)} />
        )}
        {paid > 0 && method === 'QR' && <PayQr />}
        <p className="flex items-center justify-between rounded-control bg-danger/10 p-3 font-bold text-danger">
          <span>Queda debiendo</span>
          <span className="text-xl">{money(Math.max(cents(total - paid), 0))}</span>
        </p>
        {failed && <Alert>{failed}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy || tooMuch}>
            Fiar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
