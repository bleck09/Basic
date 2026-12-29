import { useMutation, useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { ComboBox } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { Modal } from '@/components/organisms/Modal'
import { today } from '@/lib/dates'
import { listProducts } from '@/modules/products/productsApi'
import { addPurchase, listSuppliers } from '../purchasesApi'

export function PurchaseModal({ onSaved, onClose }: { onSaved: () => void; onClose: () => void }) {
  const { data: products = [] } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const { data: suppliers = [] } = useQuery({ queryKey: ['suppliers'], queryFn: listSuppliers })
  const [supplier, setSupplier] = useState('')
  const [total, setTotal] = useState('')
  const [quantities, setQuantities] = useState<Record<string, string>>({})
  const [tried, setTried] = useState(false)
  const save = useMutation({ mutationFn: addPurchase, onSuccess: onSaved })

  const lines = products
    .filter((p) => Number(quantities[p.id]) > 0)
    .map((p) => ({ productId: p.id, name: p.name, unit: p.unit, quantity: Number(quantities[p.id]) }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!(Number(total) > 0) || !lines.length) return
    save.mutate({ date: today(), supplier: supplier || 'Sin proveedor', total: Number(total), lines })
  }

  return (
    <Modal title="Nueva compra" icon="bag" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Proveedor" icon="user">
          {(field) => (
            <ComboBox
              {...field}
              value={supplier}
              onChange={setSupplier}
              options={[{ value: '', label: 'Sin proveedor' }, ...suppliers.map((s) => ({ value: s.name, label: s.name }))]}
            />
          )}
        </FormField>
        <FormField label="Total pagado (Bs)" required error={tried && !(Number(total) > 0) ? 'Pon cuánto pagaste' : undefined}>
          {(field) => <Input {...field} only="decimal" maxLength={9} value={total} onChange={(e) => setTotal(e.target.value)} />}
        </FormField>
        <fieldset className="grid grid-cols-[1fr_7rem] items-center gap-2 text-sm">
          <legend className="mb-2 text-xs font-bold text-muted uppercase">Cuánto entró</legend>
          {products.map((p) => (
            <div key={p.id} className="contents">
              <span className="truncate font-semibold">
                {p.name} <span className="text-muted">({p.unit})</span>
              </span>
              <Input
                aria-label={`${p.name}, cantidad`}
                only="decimal"
                maxLength={7}
                className="text-center"
                value={quantities[p.id] ?? ''}
                onChange={(e) => setQuantities((all) => ({ ...all, [p.id]: e.target.value }))}
              />
            </div>
          ))}
        </fieldset>
        {tried && !lines.length && <Alert>Anota al menos un corte.</Alert>}
        {save.isError && <Alert>{save.error.message}</Alert>}
        <ButtonGroup end>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={save.isPending}>
            Guardar
          </Button>
        </ButtonGroup>
      </form>
    </Modal>
  )
}
