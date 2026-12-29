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
import { CheckoutModal } from '@/components/organisms/CheckoutModal'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { toISO } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Payment } from '@/lib/payment'
import { receiptTotal, type Receipt } from '@/lib/receipt'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { listProducts } from '@/modules/products/productsApi'
import type { Product } from '@/modules/products/types'
import { addSale } from '../salesApi'
import { lineFor } from '../types'
import { QuantityModal } from './QuantityModal'

export function SellPage() {
  const { user } = useAuth()
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  // Cantidad elegida de cada producto.
  const [cart, setCart] = useState<Record<string, number>>({})
  const [picking, setPicking] = useState<Product | null>(null)
  const [customer, setCustomer] = useState('')
  const [document, setDocument] = useState('')
  const [charging, setCharging] = useState(false)
  const [receipt, setReceipt] = useState<Receipt | null>(null)

  const available = data.filter((p) => p.active)
  const chosen = available.filter((p) => cart[p.id])
  const lines = chosen.map((p) => lineFor(p, cart[p.id]))
  const total = receiptTotal(lines)
  const setQuantity = (id: string, quantity: number) => setCart((all) => ({ ...all, [id]: quantity }))

  const sell = useMutation({
    mutationFn: ({ method, cash, qr, change }: Payment) =>
      addSale({
        date: toISO(new Date()),
        customer: customer.trim() || 'Sin nombre',
        // El vendedor es quien inició sesión; no se puede elegir.
        seller: user?.name ?? '',
        sellerId: user?.id ?? '',
        payment: method,
        ...(document.trim() && { document: document.trim() }),
        cash,
        qr,
        change,
        lines,
        total,
      }),
    onSuccess: (sale) => {
      setReceipt(sale)
      setCart({})
      setCustomer('')
      setDocument('')
      toast.success('Venta registrada')
      void client.invalidateQueries({ queryKey: ['stock'] })
      return client.invalidateQueries({ queryKey: ['sales'] })
    },
    onError: (error) => toast.error(error.message),
  })

  if (isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (isPending) return <Loading />

  return (
    <div className={cn('grid grid-cols-1 items-start gap-4', lines.length > 0 && 'max-md:pb-20', 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]')}>
      <Card title="Elige el corte">
        {!available.length ? (
          <EmptyState title="Sin productos" icon="box">
            <Link to="/app/productos" className="font-bold text-primary">
              Ir a Productos
            </Link>
          </EmptyState>
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {available.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={!p.retail || sell.isPending}
                  onClick={() => setPicking(p)}
                  className={cn(
                    'relative flex h-28 w-full flex-col justify-end overflow-hidden rounded-card p-3 text-left text-on-primary shadow-md transition active:scale-95 disabled:opacity-40',
                    'bg-linear-to-br from-primary to-accent',
                    !!cart[p.id] && 'ring-4 ring-success',
                  )}
                >
                  {p.picture ? (
                    <>
                      <img src={p.picture} alt="" className="absolute inset-0 size-full object-cover" />
                      <span className="absolute inset-0 bg-linear-to-t from-overlay to-transparent" />
                    </>
                  ) : (
                    <span aria-hidden className="absolute -top-6 -right-6 size-20 rounded-full bg-on-primary/20" />
                  )}
                  <span className="relative truncate text-lg font-bold">{p.name}</span>
                  <span className="relative text-sm font-semibold">{p.retail ? `${money(p.retail)} / ${p.unit}` : 'Sin precio'}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Venta">
        {!lines.length ? (
          <EmptyState title="Toca un corte" icon="cart" />
        ) : (
          <div className="space-y-4">
            <ul className="divide-y divide-border">
              {chosen.map((p, i) => (
                <li key={p.id} className="flex items-center gap-2 py-2">
                  <button type="button" onClick={() => setPicking(p)} className="min-w-0 flex-1 text-left">
                    <span className="block truncate font-bold">{p.name}</span>
                    <span className="text-xs text-muted">
                      {lines[i].quantity} {p.unit} × {money(lines[i].price)}
                    </span>
                  </button>
                  <span className="font-bold">{money(receiptTotal([lines[i]]))}</span>
                  <IconButton icon="trash" tone="danger" label={`Quitar ${p.name}`} onClick={() => setQuantity(p.id, 0)} />
                </li>
              ))}
            </ul>
            <FormField label="Cliente (opcional)" icon="user">
              {(field) => <Input {...field} only="letters" maxLength={60} value={customer} onChange={(e) => setCustomer(e.target.value)} />}
            </FormField>
            {appConfig.askCustomerDocument && (
              <FormField label="NIT o CI (opcional)" icon="card">
                {(field) => <Input {...field} only="alphanumeric" maxLength={20} value={document} onChange={(e) => setDocument(e.target.value)} />}
              </FormField>
            )}
            <p className="flex justify-between border-t border-border pt-3 text-2xl font-bold text-primary">
              <span>Total</span>
              <span>{money(total)}</span>
            </p>
            <Button className="w-full gap-2 py-3" disabled={sell.isPending} onClick={() => setCharging(true)}>
              <Icon name="dollar" /> Cobrar
            </Button>
          </div>
        )}
      </Card>

      {/* En celular el cobro queda siempre a la mano, encima del menú. */}
      {lines.length > 0 && (
        <Button className="fixed inset-x-3 bottom-32 z-20 py-3 shadow-xl md:hidden" disabled={sell.isPending} onClick={() => setCharging(true)}>
          <span className="flex w-full items-center justify-between gap-3">
            <span>Cobrar ({lines.length})</span>
            <span className="text-lg">{money(total)}</span>
          </span>
        </Button>
      )}

      {picking && (
        <QuantityModal
          product={picking}
          current={cart[picking.id] ?? 0}
          onSave={(quantity) => {
            setQuantity(picking.id, quantity)
            setPicking(null)
          }}
          onClose={() => setPicking(null)}
        />
      )}
      {charging && (
        <CheckoutModal
          total={total}
          onConfirm={(payment) => {
            setCharging(false)
            sell.mutate(payment)
          }}
          onClose={() => setCharging(false)}
        />
      )}
      {receipt && <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
  )
}
