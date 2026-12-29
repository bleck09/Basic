import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Segmented } from '@/components/molecules/Segmented'
import { Modal } from '@/components/organisms/Modal'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { useAuth } from '@/modules/auth/useAuth'
import { productName, type Product } from '@/modules/products/types'
import { addLoss } from '../lossesApi'
import { amount, lossReasons, type LossReason } from '../types'

interface Props {
  product: Product
  left: number
  onSaved: () => void
  onClose: () => void
}

/** Lo que se perdió de un corte: cuánto y por qué. */
export function LossModal({ product, left, onSaved, onClose }: Props) {
  const { user } = useAuth()
  const [text, setText] = useState('')
  const [reason, setReason] = useState<LossReason>(lossReasons[0])
  const quantity = amount(Number(text) || 0)
  const tooMuch = quantity > left
  const value = Math.round(quantity * product.retail * 100) / 100
  const save = useMutation({
    mutationFn: () =>
      addLoss({ productId: product.id, name: productName(product), unit: product.unit, quantity, reason, value, date: today(), seller: user?.name ?? '', sellerId: user?.id ?? '' }),
    onSuccess: onSaved,
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (quantity > 0 && !tooMuch) save.mutate()
  }

  return (
    <Modal title={`Merma · ${product.name}`} icon="box" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label={`Cuánto se perdió (${product.unit})`} error={tooMuch ? `Solo quedan ${left} ${product.unit}` : undefined}>
          {(field) => <Input {...field} only="decimal" maxLength={8} autoFocus className="text-center text-2xl font-bold" value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
        <Segmented label="Motivo" value={reason} onChange={setReason} options={lossReasons.map((r) => ({ value: r, label: r }))} className="justify-center" />
        {value > 0 && !tooMuch && <p className="text-center text-sm text-muted">Son {money(value)} a precio de venta</p>}
        {save.isError && <Alert>{save.error.message}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={save.isPending || !(quantity > 0) || tooMuch}>
            Anotar merma
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
