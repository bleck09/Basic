import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { Modal } from '@/components/organisms/Modal'
import { saveProducts } from '../productsApi'
import type { Product } from '../types'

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
        <div className="grid grid-cols-[1fr_6rem_6rem] items-center gap-2 text-sm">
          <span className="text-xs font-bold text-muted uppercase">Producto</span>
          <span className="text-center text-xs font-bold text-muted uppercase">Menor</span>
          <span className="text-center text-xs font-bold text-muted uppercase">Mayor</span>
          {products.map((p) => (
            <div key={p.id} className="contents">
              <span className="truncate font-semibold">{p.name}</span>
              <Input aria-label={`${p.name}, precio por menor`} only="decimal" maxLength={8} className="text-center" value={prices[p.id].retail} onChange={(e) => set(p.id, 'retail', e.target.value)} />
              <Input aria-label={`${p.name}, precio por mayor`} only="decimal" maxLength={8} className="text-center" value={prices[p.id].wholesale} onChange={(e) => set(p.id, 'wholesale', e.target.value)} />
            </div>
          ))}
        </div>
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
