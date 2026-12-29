import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { IconButton } from '@/components/atoms/IconButton'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { EmptyState } from '@/components/molecules/EmptyState'
import { FormField } from '@/components/molecules/FormField'
import { Loading } from '@/components/molecules/Loading'
import { OptionalFields, type FieldInput } from '@/components/molecules/OptionalFields'
import { Tabs } from '@/components/molecules/Tabs'
import { CheckoutModal } from '@/components/organisms/CheckoutModal'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Modal } from '@/components/organisms/Modal'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Payment } from '@/lib/payment'
import { amountDue, receiptTotal, type Receipt } from '@/lib/receipt'
import { toast } from '@/lib/toast'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'
import { PayQr } from '@/modules/business/PayQr'
import { listStock } from '@/modules/inventory/stockApi'
import { StockTag } from '@/modules/inventory/StockTag'
import { amount } from '@/modules/inventory/types'
import { listProducts } from '@/modules/products/productsApi'
import { ProductFilters } from '@/modules/products/ProductFilters'
import { ProductThumb } from '@/modules/products/ProductThumb'
import { ProductTile } from '@/modules/products/ProductTile'
import type { Product } from '@/modules/products/types'
import { useHiddenCategories } from '@/modules/products/useHiddenCategories'
import { useProductFilter } from '@/modules/products/useProductFilter'
import { addSale } from '../salesApi'
import { lineFor } from '../types'
import { CreditModal, type Credit } from './CreditModal'
import { QuantityModal } from './QuantityModal'
import { useOrders, type Item, type Order } from '../useOrders'

export function SellPage() {
  const { user } = useAuth()
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock })
  const { orders, current, select, add, update, remove } = useOrders(user?.id ?? '')
  const { items, discount: discountText, customer, document } = current
  // Tocando un corte se agrega otra línea; tocando una línea de la cuenta se corrige.
  const [picking, setPicking] = useState<{ product: Product; item?: Item } | null>(null)
  const [dropping, setDropping] = useState(false)
  const [charging, setCharging] = useState(false)
  const [crediting, setCrediting] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  // En celular la venta no va debajo de los cortes: se abre en una ventana.
  const isDesktop = useIsDesktop()
  const [viewing, setViewing] = useState(false)

  const hidden = useHiddenCategories()
  const available = data.filter((p) => p.active && !hidden.includes(p.category))
  const filter = useProductFilter(available)
  /** Cuánto lleva una cuenta de un corte, sumando sus líneas. */
  const sumOf = (list: Item[], productId: string) => amount(list.filter((i) => i.productId === productId).reduce((total, i) => total + i.quantity, 0))
  /** Lo que todavía se puede agregar: el inventario menos lo que ya está en esta cuenta. */
  const leftOf = (productId: string) => amount((stock.data?.[productId] ?? 0) - sumOf(items, productId))
  const rowsOf = (list: Item[]) =>
    list.flatMap((item) => {
      const product = available.find((p) => p.id === item.productId)
      return product ? [{ item, product, line: lineFor(product, item.quantity, item.special, sumOf(list, product.id), item.charged) }] : []
    })
  const rows = rowsOf(items)
  const lines = rows.map((r) => r.line)
  const subtotal = receiptTotal(lines)
  const discount = Number(discountText) || 0
  // La rebaja nunca deja la venta en cero.
  const tooMuch = discount > 0 && discount >= subtotal
  const total = amountDue({ lines, discount: tooMuch ? 0 : discount })
  const save = (productId: string, quantity: number, special?: number, charged?: number, key?: number) =>
    update((o) => ({
      items: key ? o.items.map((i) => (i.key === key ? { ...i, quantity, special, charged } : i)) : [...o.items, { key: Date.now(), productId, quantity, special, charged }],
    }))
  const drop = (key: number) => {
    if (items.length === 1) setViewing(false)
    update((o) => ({ items: o.items.filter((i) => i.key !== key) }))
  }
  const charge = () => {
    setViewing(false)
    setCharging(true)
  }
  const credit = () => {
    setViewing(false)
    setCrediting(true)
  }
  /** Total de cualquiera de las cuentas abiertas, para verlo en su pestaña. */
  const orderTotal = (o: Order) => receiptTotal(rowsOf(o.items).map((r) => r.line)) - (Number(o.discount) || 0)

  const newSale = () => ({
    date: today(),
    // El vendedor es quien inició sesión; no se puede elegir.
    seller: user?.name ?? '',
    sellerId: user?.id ?? '',
    ...(document.trim() && { document: document.trim() }),
    lines,
    total,
    ...(discount > 0 && !tooMuch && { discount }),
  })
  const sell = useMutation({
    mutationFn: (order: ({ payment: Payment } | { credit: Credit }) & { orderId: number }) => {
      if ('credit' in order) {
        const { customerId, customer: name, paid, method } = order.credit
        return addSale({ ...newSale(), customerId, customer: name, payment: 'Fiado', cash: 0, qr: 0, change: 0, paid }, method)
      }
      const { method, cash, qr, change } = order.payment
      return addSale({ ...newSale(), customer: customer.trim() || 'Sin nombre', payment: method, cash, qr, change })
    },
    onSuccess: (sale, order) => {
      setReceipt(sale)
      remove(order.orderId)
      toast.success('Venta registrada')
      for (const key of ['stock', 'customers', 'payments']) void client.invalidateQueries({ queryKey: [key] })
      return client.invalidateQueries({ queryKey: ['sales'] })
    },
    onError: (error) => {
      toast.error(error.message)
      return client.invalidateQueries({ queryKey: ['stock'] })
    },
  })

  const ticket = (
    <>
      {orders.length > 1 && (
        <button
          type="button"
          onClick={() => {
            setViewing(false)
            if (lines.length) setDropping(true)
            else remove(current.id)
          }}
          className="mb-2 text-sm font-bold text-danger"
        >
          Quitar esta cuenta
        </button>
      )}
      {!lines.length ? (
        <EmptyState title="Toca un corte" icon="cart" />
      ) : (
        <div className="space-y-4">
          <ul className="divide-y divide-border">
            {rows.map(({ item, product, line }) => (
              <li key={item.key} className="flex items-center gap-2 py-2">
                <button type="button" onClick={() => setPicking({ product, item })} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <ProductThumb product={product} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-bold">{line.name}</span>
                    <span className="text-xs text-muted">
                      {line.quantity} {line.unit} × {money(line.price)}
                      {line.total !== Math.round(line.quantity * line.price * 100) / 100 && ` · sale ${money(line.quantity * line.price)}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold">{money(receiptTotal([line]))}</span>
                </button>
                <IconButton
                  icon="trash"
                  tone="danger"
                  label={`Quitar ${line.name}`}
                  className="border-transparent! bg-transparent! hover:bg-danger/10!"
                  onClick={() => drop(item.key)}
                />
              </li>
            ))}
          </ul>
          <FormField label="Cliente (opcional)" icon="user">
            {(field) => <Input {...field} only="letters" maxLength={60} value={customer} onChange={(e) => update(() => ({ customer: e.target.value }))} />}
          </FormField>
          <OptionalFields
            key={current.id}
            fields={[
              ...(appConfig.askCustomerDocument
                ? [
                    {
                      name: 'NIT',
                      label: 'NIT o CI',
                      icon: 'card' as const,
                      value: document,
                      input: (field: FieldInput) => <Input {...field} only="alphanumeric" maxLength={20} value={document} onChange={(e) => update(() => ({ document: e.target.value }))} />,
                    },
                  ]
                : []),
              {
                name: 'Rebaja',
                label: 'Rebaja en Bs',
                icon: 'tag',
                value: discountText,
                error: tooMuch ? 'Es más que el total' : undefined,
                input: (field) => <Input {...field} only="decimal" maxLength={8} value={discountText} onChange={(e) => update(() => ({ discount: e.target.value }))} />,
              },
            ]}
          />
          <div className="rounded-card bg-linear-to-r from-primary to-accent px-4 py-3 text-on-primary shadow-lg">
            {total < subtotal && (
              <p className="flex justify-between text-sm opacity-80">
                <span>Antes</span>
                <span className="line-through">{money(subtotal)}</span>
              </p>
            )}
            <p className="flex items-center justify-between gap-2 font-bold">
              <span className="text-sm tracking-wide uppercase">Total</span>
              <span className="text-3xl">{money(total)}</span>
            </p>
          </div>
          <div className="grid grid-cols-[1fr_2fr] gap-2">
            <Button variant="secondary" className="py-3" disabled={sell.isPending || tooMuch} onClick={credit}>
              Fiar
            </Button>
            <Button className="gap-2 py-3" disabled={sell.isPending || tooMuch} onClick={charge}>
              <Icon name="dollar" /> Cobrar
            </Button>
          </div>
        </div>
      )}
    </>
  )

  if (isError || stock.isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (isPending || stock.isPending) return <Loading />

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-lg">
        <ProductFilters {...filter} mascot={appConfig.illustration} />

        {/* Una pestaña por cliente que está esperando. */}
        <div className="flex items-stretch">
          <div className="min-w-0 flex-1">
            <Tabs
              compact
              label="Cuentas abiertas"
              value={String(current.id)}
              onChange={(id) => select(Number(id))}
              tabs={orders.map((o, i) => ({ value: String(o.id), label: o.customer.trim() || `Cuenta ${i + 1}`, icon: 'cart', note: orderTotal(o) > 0 ? money(orderTotal(o)) : undefined }))}
            />
          </div>
          <div className="flex shrink-0 items-center border-l border-border px-3 max-sm:px-2">
            <Button className="gap-2 rounded-full! font-bold! max-sm:gap-1 max-sm:px-3! max-sm:py-1! max-sm:text-xs!" onClick={add}>
              <Icon name="plus" />
              Nueva
            </Button>
          </div>
        </div>
      </section>

    <div className={cn('grid grid-cols-1 items-start gap-4', lines.length > 0 && 'max-md:pb-20', 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]')}>
      <Card title="Elige el corte">
        {!available.length ? (
          <EmptyState title="Sin productos" icon="box">
            <Link to="/app/productos" className="font-bold text-primary">
              Ir a Productos
            </Link>
          </EmptyState>
        ) : (
          <div className="space-y-3">
            {!filter.shown.length && <EmptyState title="No se encontró" icon="search" />}
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {filter.shown.map((p) => (
              <li key={p.id}>
                <ProductTile
                  product={p}
                  tag={<StockTag brief left={leftOf(p.id)} unit={p.unit} />}
                  added={sumOf(items, p.id) > 0 ? `${sumOf(items, p.id)} ${p.unit}` : undefined}
                  footer={p.retail ? `${money(p.retail)} / ${p.unit}` : 'Sin precio'}
                  disabled={!p.retail || leftOf(p.id) <= 0 || sell.isPending}
                  onClick={() => setPicking({ product: p })}
                />
              </li>
            ))}
          </ul>
          </div>
        )}
      </Card>

      {isDesktop && <Card title={lines.length ? `Venta · ${lines.length} ${lines.length === 1 ? 'corte' : 'cortes'}` : 'Venta'}>{ticket}</Card>}

      {/* En celular el cobro queda siempre a la mano, encima del menú. */}
      {lines.length > 0 && (
        <div className="hide-on-keyboard fixed inset-x-3 bottom-32 z-20 grid grid-cols-[2fr_3fr] gap-2 md:hidden">
          <Button variant="secondary" className="gap-2 py-3 shadow-xl" onClick={() => setViewing(true)}>
            <Icon name="cart" /> Ver venta ({lines.length})
          </Button>
          <Button className="py-3 shadow-xl" disabled={sell.isPending || tooMuch} onClick={charge}>
            <span className="flex w-full items-center justify-between gap-2">
              <span>Cobrar</span>
              <span className="text-lg">{money(total)}</span>
            </span>
          </Button>
        </div>
      )}

      {viewing && !isDesktop && (
        <Modal title={customer.trim() || `Cuenta ${orders.findIndex((o) => o.id === current.id) + 1}`} icon="cart" onClose={() => setViewing(false)}>
          {ticket}
        </Modal>
      )}
      {picking && (
        <QuantityModal
          product={picking.product}
          current={picking.item?.quantity}
          available={amount(leftOf(picking.product.id) + (picking.item?.quantity ?? 0))}
          already={amount(sumOf(items, picking.product.id) - (picking.item?.quantity ?? 0))}
          special={picking.item?.special}
          charged={picking.item?.charged}
          onSave={(quantity, special, charged) => {
            save(picking.product.id, quantity, special, charged, picking.item?.key)
            setPicking(null)
          }}
          onClose={() => setPicking(null)}
        />
      )}
      {dropping && (
        <ConfirmDialog
          title="¿Quitar esta cuenta?"
          message={money(total)}
          confirmLabel="Quitar"
          onConfirm={() => {
            remove(current.id)
            setDropping(false)
          }}
          onClose={() => setDropping(false)}
        />
      )}
      {charging && (
        <CheckoutModal
          total={total}
          qrCode={<PayQr />}
          onConfirm={(payment) => {
            setCharging(false)
            sell.mutate({ payment, orderId: current.id })
          }}
          onClose={() => setCharging(false)}
        />
      )}
      {crediting && (
        <CreditModal
          total={total}
          onConfirm={(credit) => {
            setCrediting(false)
            sell.mutate({ credit, orderId: current.id })
          }}
          onClose={() => setCrediting(false)}
        />
      )}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
    </div>
  )
}
