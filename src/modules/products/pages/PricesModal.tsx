import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { EmptyState } from '@/components/molecules/EmptyState'
import { FormField } from '@/components/molecules/FormField'
import { SearchBar } from '@/components/molecules/SearchBar'
import { Modal } from '@/components/organisms/Modal'
import { cn } from '@/lib/cn'
import { saveProducts } from '../productsApi'
import { ProductThumb } from '../ProductThumb'
import { productName, type Product } from '../types'

const text = (value: number) => (value ? String(value) : '')
const plain = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Cambiar los precios del día de todos los productos en una sola pantalla. */
export function PricesModal({ products, onSaved, onClose }: { products: Product[]; onSaved: () => void; onClose: () => void }) {
  const [prices, setPrices] = useState(() => Object.fromEntries(products.map((p) => [p.id, { retail: text(p.retail), wholesale: text(p.wholesale) }])))
  const set = (id: string, key: 'retail' | 'wholesale', value: string) => setPrices((all) => ({ ...all, [id]: { ...all[id], [key]: value } }))
  const [search, setSearch] = useState('')
  const shown = products.filter((p) => plain(productName(p)).includes(plain(search.trim())))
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
      <form onSubmit={submit}>
        {/* Fijo arriba: la lista puede ser larga. Enter aquí no debe guardar. */}
        <div className="sticky top-0 z-20 -mx-5 -mt-5 bg-surface px-5 py-3" onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}>
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar producto" wide />
        </div>
        {!shown.length && <EmptyState title="No se encontró" icon="box" />}
        <ul className="divide-y divide-border">
          {shown.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2">
              <ProductThumb product={p} />
              <div className="min-w-0 flex-1 space-y-1">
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
              </div>
            </li>
          ))}
        </ul>
        {/* Cuenta también los cambiados que el buscador no muestra ahora. */}
        <div className="sticky bottom-0 z-20 -mx-5 -mb-5 space-y-2 border-t border-border bg-surface px-5 py-3 max-sm:-mb-8 max-sm:pb-8">
          {save.isError && <Alert>{save.error.message}</Alert>}
          <ButtonGroup end>
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!changed.length || save.isPending}>
              Guardar {changed.length || ''}
            </Button>
          </ButtonGroup>
        </div>
      </form>
    </Modal>
  )
}
