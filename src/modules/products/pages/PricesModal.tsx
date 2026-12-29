import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Modal } from '@/components/organisms/Modal'
import { cn } from '@/lib/cn'
import { saveProducts } from '../productsApi'
import { productName, type Product } from '../types'

const text = (value: number) => (value ? String(value) : '')

/** Cambiar los precios del día de todos los productos en una sola pantalla. */
export function PricesModal({ products, onSaved, onClose }: { products: Product[]; onSaved: () => void; onClose: () => void }) {
  const [prices, setPrices] = useState(() => Object.fromEntries(products.map((p) => [p.id, { retail: text(p.retail), wholesale: text(p.wholesale) }])))
  const set = (id: string, key: 'retail' | 'wholesale', value: string) => setPrices((all) => ({ ...all, [id]: { ...all[id], [key]: value } }))
  const save = useMutation({ mutationFn: saveProducts, onSuccess: onSaved })

  // Solo se guardan los que cambiaron.
  const changed = products
    .map((p) => ({ ...p, retail: Number(prices[p.id].retail), wholesale: Number(prices[p.id].wholesale) }))
    .filter((next, i) => next.retail !== products[i].retail || next.wholesale !== products[i].wholesale)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(changed)
  }

  return (
    <Modal title="Precios de hoy" icon="dollar" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <ul className="divide-y divide-border">
          {products.map((p) => (
            <li key={p.id} className="space-y-1 py-2 first:pt-0">
              <p className="truncate text-sm font-bold">{productName(p)}</p>
              <div className="grid grid-cols-2 gap-2">
                {(['retail', 'wholesale'] as const).map((key) => {
                  const label = key === 'retail' ? 'Menor' : 'Mayor'
                  return (
                    <FormField key={key} label={`${label} (Bs)`}>
                      {(field) => (
                        <Input
                          {...field}
                          only="decimal"
                          maxLength={8}
                          aria-label={`${p.name}, precio por ${label.toLowerCase()}`}
                          className={cn(field.className, 'text-center font-bold')}
                          value={prices[p.id][key]}
                          onChange={(e) => set(p.id, key, e.target.value)}
                        />
                      )}
                    </FormField>
                  )
                })}
              </div>
            </li>
          ))}
        </ul>
        {save.isError && <Alert>{save.error.message}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={!changed.length || save.isPending}>
            Guardar {changed.length || ''}
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
