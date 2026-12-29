import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useParams } from 'react-router'
import { useBackTo } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { IconButton } from '@/components/atoms/IconButton'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { ComboBox } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { Loading } from '@/components/molecules/Loading'
import { PageHeader } from '@/components/molecules/PageHeader'
import { Modal } from '@/components/organisms/Modal'
import { cn } from '@/lib/cn'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { ProductModal } from '@/modules/products/pages/ProductModal'
import { listProducts } from '@/modules/products/productsApi'
import { ProductFilters } from '@/modules/products/ProductFilters'
import { ProductTile } from '@/modules/products/ProductTile'
import { useHiddenCategories } from '@/modules/products/useHiddenCategories'
import { emptyProduct, productName, type Product } from '@/modules/products/types'
import { useProductFilter } from '@/modules/products/useProductFilter'
import { addPurchase, listPurchases, listSuppliers, replacePurchase } from '../purchasesApi'
import { listStock } from '../stockApi'
import { StockTag } from '../StockTag'
import { amount, type Purchase } from '../types'

const cents = (value: number) => Math.round(value * 100) / 100

/** Lo que se va escribiendo de cada corte. */
interface Draft {
  quantity: string
  /** Lo que cuestan todos esos kilos. */
  cost: string
  /** En cuánto lo dejaron; null mientras no se toca "Rebaja". */
  final: string | null
}

/** Lo que de verdad se paga por el corte. */
const paidFor = (d: Draft) => Number(d.final) || Number(d.cost) || 0

/** Muestra u oculta la casilla de la rebaja. */
function DiscountButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <Button variant={active ? 'primary' : 'secondary'} aria-pressed={active} className="gap-1 px-3! py-1.5! text-xs!" onClick={onClick}>
      <Icon name="tag" className="size-4" /> Rebaja
    </Button>
  )
}

/** Hoja para registrar o corregir una compra. */
export function PurchaseFormPage() {
  const { id } = useParams()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['purchases'], queryFn: listPurchases, enabled: !!id })

  if (!id) return <PurchaseForm />
  if (isError) return <Alert>No se pudo cargar la compra.</Alert>
  if (isPending) return <Loading />
  const purchase = data.find((p) => p.id === id && !p.voided)
  return purchase ? <PurchaseForm purchase={purchase} /> : <Navigate to="/app/compras" replace />
}

function PurchaseForm({ purchase }: { purchase?: Purchase }) {
  const client = useQueryClient()
  const back = useBackTo('/app/compras')
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const { data: suppliers = [] } = useQuery({ queryKey: ['suppliers'], queryFn: listSuppliers })
  const { data: stock = {} } = useQuery({ queryKey: ['stock'], queryFn: listStock })
  const [supplier, setSupplier] = useState(purchase && purchase.supplier !== 'Sin proveedor' ? purchase.supplier : '')
  const { data: history = [] } = useQuery({ queryKey: ['purchases'], queryFn: listPurchases })
  // Solo los cortes que se fueron agregando, en ese orden.
  const [bought, setBought] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      (purchase?.lines ?? []).map((l) => {
        const cost = l.list ?? l.total
        return [l.productId, { quantity: String(l.quantity), cost: cost ? String(cost) : '', final: l.list ? String(l.total) : null }]
      }),
    ),
  )
  // Total rebajado (o escrito a mano); null mientras sea la suma de los cortes.
  const [paid, setPaid] = useState(() =>
    purchase && purchase.total !== cents((purchase.lines ?? []).reduce((sum, l) => sum + (l.total ?? 0), 0)) ? String(purchase.total) : null,
  )
  const [viewing, setViewing] = useState(false)
  const isDesktop = useIsDesktop()
  const [creating, setCreating] = useState<Product | null>(null)
  const [tried, setTried] = useState(false)

  const hidden = useHiddenCategories()
  // Lo que ya está en la compra se sigue viendo aunque su categoría esté deshabilitada.
  const all = (products.data ?? []).filter((p) => !hidden.includes(p.category) || bought[p.id])
  const filter = useProductFilter(all)
  const added = Object.keys(bought).flatMap((key) => all.find((p) => p.id === key) ?? [])
  // El monto es opcional (por si se pagó todo junto). El precio por kg se calcula solo.
  const lines = added.map((p) => {
    const draft = bought[p.id]
    const quantity = Number(draft.quantity) || 0
    const total = paidFor(draft)
    const cost = Number(draft.cost) || 0
    return { productId: p.id, name: productName(p), unit: p.unit, quantity, total, list: cost > total ? cost : 0, price: quantity ? cents(total / quantity) : 0 }
  })
  const complete = lines.length > 0 && lines.every((l) => l.quantity > 0)
  // La suma solo sirve si todos los cortes tienen su monto.
  const priced = lines.length > 0 && lines.every((l) => l.total)
  const sum = cents(lines.reduce((total, l) => total + l.total, 0))
  const total = Number(paid) || (priced ? sum : 0)
  /** Precio por kg de la última vez que se compró. */
  const lastPrice = (productId: string) => history.filter((h) => !h.voided).flatMap((h) => h.lines).find((l) => l.productId === productId && l.price)?.price

  const drop = (key: string) => {
    if (added.length === 1) setViewing(false)
    setBought((b) => Object.fromEntries(Object.entries(b).filter(([k]) => k !== key)))
  }
  const select = (key: string) => setBought((b) => (b[key] ? b : { ...b, [key]: { quantity: '', cost: '', final: null } }))
  const change = (key: string, values: Partial<Draft>) => setBought((b) => ({ ...b, [key]: { ...b[key], ...values } }))
  /** Tocar un corte lo anota; tocarlo otra vez lo quita, salvo que ya tenga kilos. */
  const toggle = (key: string) => {
    if (!bought[key]) select(key)
    else if (!bought[key].quantity) drop(key)
    else setViewing(true)
  }

  const save = useMutation({
    mutationFn: (data: Parameters<typeof addPurchase>[0]) => (purchase ? replacePurchase(purchase.id, data) : addPurchase(data)),
    onSuccess: () => {
      toast.success(purchase ? 'Compra corregida' : 'Compra registrada')
      for (const key of ['purchases', 'stock']) void client.invalidateQueries({ queryKey: [key] })
      back()
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!(total > 0) || !complete) return
    // Firestore no admite campos sin valor.
    const clean = lines.map(({ price, total: line, list, ...l }) => ({ ...l, ...(price && { price }), ...(line && { total: line }), ...(list && { list }) }))
    save.mutate({ date: purchase?.date ?? today(), supplier: supplier || 'Sin proveedor', total, lines: clean })
  }

  /** El producto recién creado entra de una vez a la compra. */
  const created = async () => {
    const known = new Set((products.data ?? []).map((p) => p.id))
    setCreating(null)
    toast.success('Producto creado')
    const next = (await products.refetch()).data?.find((p) => !known.has(p.id))
    if (next) select(next.id)
  }

  if (products.isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (products.isPending) return <Loading />

  const ticket = (
    <form onSubmit={submit} noValidate className="space-y-4">
      {!lines.length ? (
        <EmptyState title="Toca un corte" icon="bag" />
      ) : (
        <ul className="divide-y divide-border">
          {added.map((p) => {
            const draft = bought[p.id]
            const off = Number(draft.final) ? cents((Number(draft.cost) || 0) - Number(draft.final)) : 0
            return (
              <li key={p.id} className="space-y-2 py-3 first:pt-0">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate font-bold">{productName(p)}</span>
                  <DiscountButton active={draft.final !== null} onClick={() => change(p.id, { final: draft.final === null ? '' : null })} />
                  <IconButton icon="trash" tone="danger" label={`Quitar ${p.name}`} onClick={() => drop(p.id)} />
                </div>
                <div className={cn('grid gap-2', draft.final === null ? 'grid-cols-2' : 'grid-cols-3')}>
                  <FormField label={p.unit === 'kg' ? 'Kilos' : 'Unidades'}>
                    {(field) => (
                      <Input
                        {...field}
                        only={p.unit === 'kg' ? 'decimal' : 'number'}
                        maxLength={7}
                        aria-label={`${p.name}, cantidad`}
                        aria-invalid={tried && !(Number(draft.quantity) > 0)}
                        className={cn(field.className, 'text-center font-bold')}
                        value={draft.quantity}
                        onChange={(e) => change(p.id, { quantity: e.target.value })}
                      />
                    )}
                  </FormField>
                  <FormField label="Cuesta Bs">
                    {(field) => (
                      <Input
                        {...field}
                        only="decimal"
                        maxLength={9}
                        aria-label={`${p.name}, cuesta`}
                        className={cn(field.className, 'text-center font-bold')}
                        value={draft.cost}
                        onChange={(e) => change(p.id, { cost: e.target.value })}
                      />
                    )}
                  </FormField>
                  {draft.final !== null && (
                    <FormField label="Me dejan en">
                      {(field) => (
                        <Input
                          {...field}
                          autoFocus={!draft.final}
                          only="decimal"
                          maxLength={9}
                          aria-label={`${p.name}, me dejan en`}
                          className={cn(field.className, 'text-center font-bold text-primary')}
                          value={draft.final ?? ''}
                          onChange={(e) => change(p.id, { final: e.target.value })}
                        />
                      )}
                    </FormField>
                  )}
                </div>
                {off > 0 && <p className="text-xs font-bold text-success">Te rebajaron {money(off)}</p>}
              </li>
            )
          })}
        </ul>
      )}
      <FormField label="Proveedor" icon="user">
        {(field) => (
          <ComboBox
            {...field}
            value={supplier}
            onChange={setSupplier}
            options={[{ value: '', label: 'Sin proveedor' }, ...suppliers.filter((s) => !s.disabled || s.name === supplier).map((s) => ({ value: s.name, label: s.name }))]}
          />
        )}
      </FormField>
      {priced ? (
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <span className="flex-1 text-2xl font-bold text-primary">Total</span>
            <DiscountButton active={paid !== null} onClick={() => setPaid(paid === null ? '' : null)} />
            <span className={cn('text-2xl font-bold text-primary', total < sum && 'text-base! text-muted line-through')}>{money(sum)}</span>
          </div>
          {paid !== null && (
            <FormField label="Me dejan todo en (Bs)">
              {(field) => (
                <Input {...field} autoFocus={!paid} only="decimal" maxLength={9} className={cn(field.className, 'text-2xl! font-bold text-primary')} value={paid} onChange={(e) => setPaid(e.target.value)} />
              )}
            </FormField>
          )}
          {total < sum && (
            <p className="flex justify-between font-bold text-success">
              <span>Te rebajaron {money(sum - total)}</span>
              <span className="text-2xl">{money(total)}</span>
            </p>
          )}
        </div>
      ) : (
        <FormField label="Total pagado (Bs)" required error={tried && !(total > 0) ? 'Pon cuánto pagaste' : undefined}>
          {(field) => <Input {...field} only="decimal" maxLength={9} className={cn(field.className, 'text-2xl! font-bold text-primary')} value={paid ?? ''} onChange={(e) => setPaid(e.target.value || null)} />}
        </FormField>
      )}
      {tried && !complete && <Alert>{lines.length ? 'Pon los kilos de cada uno.' : 'Agrega al menos un corte.'}</Alert>}
      {save.isError && <Alert>{save.error.message}</Alert>}
      <Button type="submit" className="w-full py-3" disabled={save.isPending}>
        Guardar compra
      </Button>
    </form>
  )

  return (
    <div className={cn('space-y-4', lines.length > 0 && 'max-md:pb-20')}>
      <PageHeader title={purchase ? 'Editar compra' : 'Nueva compra'} subtitle="Compras" onBack={back} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="overflow-hidden rounded-card border border-border bg-surface shadow-md">
          <ProductFilters {...filter} />
          <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3">
            {filter.shown.map((p) => (
              <li key={p.id}>
                <ProductTile
                  product={p}
                  tag={<StockTag brief left={amount(stock[p.id] ?? 0)} unit={p.unit} />}
                  added={bought[p.id] && (bought[p.id].quantity ? `+${bought[p.id].quantity} ${p.unit}` : '✓')}
                  footer={lastPrice(p.id) ? `${money(lastPrice(p.id)!)} / ${p.unit}` : bought[p.id] ? 'Anotado' : 'Tocar para anotar'}
                  onClick={() => toggle(p.id)}
                />
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => setCreating({ ...emptyProduct, name: filter.search.trim() })}
                className="flex h-28 w-full flex-col items-center justify-center gap-1 rounded-card border-2 border-dashed border-primary text-sm font-bold text-primary"
              >
                <Icon name="plus" className="size-6" />
                Nuevo producto
              </button>
            </li>
          </ul>
        </section>

        {isDesktop && <Card title="Compra">{ticket}</Card>}
      </div>

      {/* En celular la compra se abre desde esta barra, sin bajar hasta el final. */}
      {!isDesktop && lines.length > 0 && (
        <div className="hide-on-keyboard fixed inset-x-3 bottom-32 z-20">
          <Button className="w-full py-3 shadow-xl" onClick={() => setViewing(true)}>
            <span className="flex w-full items-center justify-between gap-3">
              <span>Poner kilos y precios ({lines.length})</span>
              <span className="text-lg">{total > 0 ? money(total) : ''}</span>
            </span>
          </Button>
        </div>
      )}
      {viewing && !isDesktop && (
        <Modal title="Compra" icon="bag" onClose={() => setViewing(false)}>
          {ticket}
        </Modal>
      )}

      {creating && <ProductModal product={creating} onSaved={created} onClose={() => setCreating(null)} />}
    </div>
  )
}
