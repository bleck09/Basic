import { useState, type FormEvent } from 'react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Modal } from '@/components/organisms/Modal'
import { money } from '@/lib/money'
import { receiptTotal } from '@/lib/receipt'
import type { Product } from '@/modules/products/types'
import { isWholesale, lineFor } from '../types'

/** Cuánto lleva de un corte; muestra al instante el precio que corresponde. */
export function QuantityModal({ product, current, onSave, onClose }: { product: Product; current: number; onSave: (quantity: number) => void; onClose: () => void }) {
  const [text, setText] = useState(current ? String(current) : '')
  const quantity = Number(text) || 0
  const line = lineFor(product, quantity)
  const quick = product.unit === 'kg' ? [0.5, 1, 2, 5, 10] : [1, 2, 3, 5, 10]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (quantity > 0) onSave(quantity)
  }

  return (
    <Modal title={product.name} icon="cart" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label={product.unit === 'kg' ? 'Kilos' : 'Unidades'}>
          {(field) => (
            <Input {...field} autoFocus only={product.unit === 'kg' ? 'decimal' : 'number'} maxLength={7} className="text-center text-2xl font-bold" value={text} onChange={(e) => setText(e.target.value)} />
          )}
        </FormField>
        <div className="grid grid-cols-5 gap-2">
          {quick.map((n) => (
            <Button key={n} variant="secondary" className="px-0" onClick={() => setText(String(n))}>
              {n}
            </Button>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-control bg-primary-soft p-3">
          <span className="text-sm">
            {money(line.price)} / {product.unit} {isWholesale(product, quantity) && <Badge solid>Por mayor</Badge>}
          </span>
          <span className="text-2xl font-bold text-primary">{money(receiptTotal([line]))}</span>
        </div>
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!quantity}>
            {current ? 'Cambiar' : 'Agregar'}
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
