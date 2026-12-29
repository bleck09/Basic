import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { Modal } from '@/components/organisms/Modal'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { useAuth } from '@/modules/auth/useAuth'
import { PayQr } from '@/modules/business/PayQr'
import { addAbono } from '../creditsApi'
import { cents, payMethods, type Customer, type PayMethod } from '../types'

export function AbonoModal({ customer, onSaved, onClose }: { customer: Customer; onSaved: () => void; onClose: () => void }) {
  const { user } = useAuth()
  const debt = cents(customer.balance)
  const [text, setText] = useState('')
  const [method, setMethod] = useState<PayMethod>('Efectivo')
  const amount = Number(text)
  const save = useMutation({ mutationFn: addAbono, onSuccess: onSaved })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!(amount > 0) || amount > debt) return
    save.mutate({ customerId: customer.id, customer: customer.name, amount: cents(amount), method, date: today(), seller: user?.name ?? '', sellerId: user?.id ?? '' })
  }

  return (
    <Modal title={customer.name} icon="dollar" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-center">
          <span className="block text-sm text-muted">Debe</span>
          <span className="text-4xl font-bold text-danger">{money(debt)}</span>
        </p>
        <FormField label="Cuánto paga (Bs)" error={amount > debt ? 'Es más de lo que debe' : undefined}>
          {(field) => <Input {...field} only="decimal" maxLength={9} className="text-center text-2xl font-bold" value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
        <Button variant="secondary" className="w-full" onClick={() => setText(debt.toFixed(2))}>
          Paga todo
        </Button>
        <RadioGroup legend="Forma de pago" name="abono" selected={method} options={payMethods.map((m) => ({ value: m, label: m }))} onChange={(e) => setMethod(e.target.value as PayMethod)} />
        {method === 'QR' && <PayQr />}
        {save.isError && <Alert>{save.error.message}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!(amount > 0) || amount > debt || save.isPending}>
            Abonar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
