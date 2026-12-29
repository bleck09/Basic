import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { IconButton } from '@/components/atoms/IconButton'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'
import { listProducts } from '@/modules/products/productsApi'
import { productName, type Product } from '@/modules/products/types'
import { listStock, setStock } from '../stockApi'
import { StockTag } from '../StockTag'
import { amount } from '../types'

export function InventoryPage() {
  const [editing, setEditing] = useState<Product | null>(null)
  const client = useQueryClient()
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock })

  if (products.isError || stock.isError) return <Alert>No se pudo cargar el inventario.</Alert>
  if (products.isPending || stock.isPending) return <Loading />

  const left = (p: Product) => amount(stock.data[p.id] ?? 0)
  const kilos = amount(products.data.filter((p) => p.unit === 'kg').reduce((total, p) => total + Math.max(left(p), 0), 0))

  return (
    <div className="space-y-4">
      <HeroBanner label="En stock" value={`${kilos} kg`} caption="de carne">
        <Link to="/app/compras/nueva" className="inline-flex rounded-control bg-surface px-4 py-2 text-sm font-bold text-text">
          Registrar compra
        </Link>
      </HeroBanner>

      <Card title="Inventario">
        {!products.data.length ? (
          <EmptyState title="Sin productos" icon="box" />
        ) : (
          <ul className="divide-y divide-border">
            {/* Primero lo que se está acabando. */}
            {[...products.data].sort((a, b) => left(a) - left(b)).map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{productName(p)}</span>
                  {left(p) < 0 && (
                    <span className="block text-xs text-danger">
                      Falta registrar {-left(p)} {p.unit}
                    </span>
                  )}
                </span>
                <StockTag left={left(p)} unit={p.unit} />
                <IconButton icon="edit" label={`Ajustar ${p.name}`} onClick={() => setEditing(p)} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      {editing && (
        <CountModal
          product={editing}
          current={left(editing)}
          onSaved={() => {
            toast.success('Inventario ajustado')
            setEditing(null)
            return client.invalidateQueries({ queryKey: ['stock'] })
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

/** Para corregir con lo que se pesó de verdad (merma, conteo del día). */
function CountModal({ product, current, onSaved, onClose }: { product: Product; current: number; onSaved: () => void; onClose: () => void }) {
  const [text, setText] = useState(current > 0 ? String(current) : '')
  const save = useMutation({ mutationFn: () => setStock(product.id, Number(text) || 0), onSuccess: onSaved })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate()
  }

  return (
    <Modal title={product.name} icon="box" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <FormField label={`Cuánto hay ahora (${product.unit})`}>
          {(field) => <Input {...field} only="decimal" maxLength={8} className="text-center text-2xl font-bold" value={text} onChange={(e) => setText(e.target.value)} />}
        </FormField>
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
