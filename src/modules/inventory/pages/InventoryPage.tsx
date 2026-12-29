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
import { DataTable } from '@/components/organisms/DataTable'
import { Modal } from '@/components/organisms/Modal'
import { VoidModal } from '@/components/organisms/VoidModal'
import { shortDate } from '@/lib/dates'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { listProducts } from '@/modules/products/productsApi'
import { productName, type Product } from '@/modules/products/types'
import { listLosses, voidLoss } from '../lossesApi'
import { listStock, setStock } from '../stockApi'
import { StockTag } from '../StockTag'
import { amount, stockLevel, stockText, type Loss } from '../types'
import { LossModal } from './LossModal'

export function InventoryPage() {
  const [editing, setEditing] = useState<Product | null>(null)
  const [losing, setLosing] = useState<Product | null>(null)
  const [voiding, setVoiding] = useState<Loss | null>(null)
  const client = useQueryClient()
  const { user } = useAuth()
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock })
  const losses = useQuery({ queryKey: ['losses'], queryFn: listLosses })
  const refresh = () => Promise.all(['stock', 'losses'].map((key) => client.invalidateQueries({ queryKey: [key] })))
  const annul = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => voidLoss(id, reason, user?.name ?? ''),
    onSuccess: () => {
      toast.success('Merma anulada')
      setVoiding(null)
      return refresh()
    },
  })

  if (products.isError || stock.isError) return <Alert>No se pudo cargar el inventario.</Alert>
  if (products.isPending || stock.isPending) return <Loading />

  const left = (p: Product) => amount(stock.data[p.id] ?? 0)
  const kilos = amount(products.data.filter((p) => p.unit === 'kg').reduce((total, p) => total + Math.max(left(p), 0), 0))

  const recent = (losses.data ?? []).slice(0, 10)

  return (
    <div className="space-y-4">
      <HeroBanner label="En stock" value={`${kilos} kg`} caption="de carne">
        <Link to="/app/compras/nueva" className="inline-flex rounded-control bg-surface px-4 py-2 text-sm font-bold text-text">
          Registrar compra
        </Link>
      </HeroBanner>

      {!products.data.length ? (
        <EmptyState title="Sin productos" icon="box" />
      ) : (
        <DataTable
          title="Inventario"
          // Primero lo que se está acabando.
          rows={[...products.data].sort((a, b) => left(a) - left(b))}
          rowKey={(p) => p.id}
          tableOnly
          tabs={[{ label: 'Por acabarse', match: (p) => stockLevel(left(p)) !== 'ok' }]}
          cardHeader="Corte"
          card={(p) => ({ title: productName(p), image: p.picture, subtitle: left(p) < 0 ? `Falta registrar ${-left(p)} ${p.unit}` : p.category, value: stockText(left(p), p.unit) })}
          columns={[
            { header: 'Categoría', wide: true, value: (p) => p.category },
            {
              header: 'En stock',
              value: (p) => stockText(left(p), p.unit),
              render: (p) => (
                <>
                  <StockTag left={left(p)} unit={p.unit} />
                  {left(p) < 0 && (
                    <span className="block text-xs text-danger">
                      Falta registrar {-left(p)} {p.unit}
                    </span>
                  )}
                </>
              ),
            },
          ]}
          actions={(p) => [
            { label: `Ajustar ${p.name}`, icon: 'edit' as const, onClick: () => setEditing(p) },
            ...(left(p) > 0 ? [{ label: `Anotar merma de ${p.name}`, icon: 'minus' as const, tone: 'danger' as const, onClick: () => setLosing(p) }] : []),
          ]}
          searchPlaceholder="Buscar corte"
          exportName="Inventario"
        />
      )}

      {losses.isError && <Alert>No se pudieron cargar las mermas. Publica las reglas nuevas.</Alert>}
      {!!recent.length && (
        <Card title="Últimas mermas">
          <ul className="divide-y divide-border">
            {recent.map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className={l.voided ? 'line-clamp-2 font-semibold line-through opacity-60' : 'line-clamp-2 font-semibold'}>{l.name}</span>
                  <span className="block text-xs text-muted">
                    {shortDate(l.date)} · {l.reason}
                  </span>
                  {l.voidReason && <span className="block text-xs font-semibold text-danger">{l.voidReason}</span>}
                </span>
                <span className={l.voided ? 'shrink-0 font-bold text-muted line-through' : 'shrink-0 font-bold'}>
                  {l.quantity} {l.unit}
                </span>
                {l.voided ? <span className="size-9 shrink-0" /> : <IconButton icon="trash" tone="danger" label={`Anular merma de ${l.name}`} onClick={() => setVoiding(l)} />}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {losing && (
        <LossModal
          product={losing}
          left={left(losing)}
          onSaved={() => {
            toast.success('Merma anotada')
            setLosing(null)
            return refresh()
          }}
          onClose={() => setLosing(null)}
        />
      )}
      {voiding && (
        <VoidModal
          title={`Anular merma · ${voiding.quantity} ${voiding.unit}`}
          busy={annul.isPending}
          error={annul.error?.message}
          onConfirm={(reason) => annul.mutate({ id: voiding.id, reason })}
          onClose={() => {
            annul.reset()
            setVoiding(null)
          }}
        />
      )}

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

/** Para corregir con lo que se pesó de verdad (conteo del día). */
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
