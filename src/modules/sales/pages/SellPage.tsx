import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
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
import { SavingScreen } from '@/components/organisms/SavingScreen'
import { appConfig } from '@/config/app'
import { cn } from '@/lib/cn'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import type { Payment } from '@/lib/payment'
import { amountDue, receiptTotal } from '@/lib/receipt'
import { primeSound, successSound } from '@/lib/sound'
import { toast } from '@/lib/toast'
import { useEveryMinute } from '@/lib/useEveryMinute'
import { useIsDesktop } from '@/lib/useIsDesktop'
import { useAuth } from '@/modules/auth/useAuth'
import { addBooking, getBooking, listBookings, weighBooking } from '@/modules/bookings/bookingsApi'
import { BookingModal, type BookingData } from '@/modules/bookings/pages/BookingModal'
import { heldStock, later, totalText, unweighed } from '@/modules/bookings/types'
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
import { useBookingHistory } from '../useBookingHistory'
import { lineFor, type Sale } from '../types'
import { CreditModal, type Credit } from './CreditModal'
import { QuantityModal } from './QuantityModal'
import { closeDelivery, useOrders, type Item, type Order } from '../useOrders'

export function SellPage() {
  const { user } = useAuth()
  const client = useQueryClient()
  const navigate = useNavigate()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const stock = useQuery({ queryKey: ['stock'], queryFn: listStock })
  const bookings = useQuery({ queryKey: ['bookings'], queryFn: listBookings })
  const { orders, current, select, add, update, remove } = useOrders(user?.id ?? '')
  const { items, discount: discountText, customer, document, booking, editing, delivery } = current
  const [reserving, setReserving] = useState(false)
  // Tocando un corte se agrega otra línea; tocando una línea de la cuenta se corrige.
  const [picking, setPicking] = useState<{ product: Product; item?: Item } | null>(null)
  const [dropping, setDropping] = useState(false)
  const [charging, setCharging] = useState(false)
  const [crediting, setCrediting] = useState(false)
  const [receipt, setReceipt] = useState<Sale | null>(null)
  const full = useBookingHistory(receipt)
  // En celular la venta no va debajo de los cortes: se abre en una ventana.
  const isDesktop = useIsDesktop()
  const [viewing, setViewing] = useState(false)

  const hidden = useHiddenCategories()
  const available = data.filter((p) => p.active && !hidden.includes(p.category))
  const filter = useProductFilter(available)
  /** Cuánto lleva una cuenta de un corte, sumando sus líneas. */
  const sumOf = (list: Item[], productId: string) => amount(list.filter((i) => i.productId === productId).reduce((total, i) => total + i.quantity, 0))
  /** Lo que todavía se puede agregar: el inventario menos lo que ya está en esta cuenta. */
  // Lo reservado para hoy y mañana no se vende a otro.
  useEveryMinute()
  const held = heldStock(bookings.data ?? [], delivery?.id)
  const leftOf = (productId: string) => amount((stock.data?.[productId] ?? 0) - (held[productId] ?? 0) - sumOf(items, productId))
  // En una reserva ya anotada entran también los cortes que luego se deshabilitaron.
  const rowsOf = (list: Item[], pool: Product[] = available) =>
    list.flatMap((item) => {
      const product = pool.find((p) => p.id === item.productId)
      return product ? [{ item, product, line: lineFor(product, item.quantity, item.special, sumOf(list, product.id), item.charged) }] : []
    })
  const rows = rowsOf(items, booking || delivery ? data : available)
  const lines = rows.map((r) => r.line)
  // Solo pasa al reservar o al entregar: falta poner el peso.
  const pending = unweighed(lines)
  // Una reserva anotada después puede apartar lo que esta cuenta ya llevaba.
  const taken = booking ? undefined : rows.find((r) => r.line.quantity > 0 && held[r.product.id] && leftOf(r.product.id) < 0)
  const subtotal = receiptTotal(lines)
  const discount = Number(discountText) || 0
  // La rebaja nunca deja la venta en cero.
  const tooMuch = discount > 0 && discount >= subtotal
  const total = amountDue({ lines, discount: tooMuch ? 0 : discount })
  // Lo que falta cobrar y, si el peso salió menor que el adelanto, lo que se devuelve.
  const advance = delivery?.advance ?? 0
  const applied = Math.min(advance, total)
  const due = Math.round((total - applied) * 100) / 100
  const back = Math.round((advance - applied) * 100) / 100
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
    // Con todo pagado por adelantado no hay nada que cobrar.
    if (delivery && !due) {
      primeSound()
      sell.mutate({ payment: { method: 'Efectivo', cash: 0, qr: 0, change: 0 }, orderId: current.id })
    } else setCharging(true)
  }
  const reserve = () => {
    setViewing(false)
    if (editing) changes.mutate({ id: editing, orderId: current.id })
    else setReserving(true)
  }
  const credit = () => {
    setViewing(false)
    setCrediting(true)
  }
  /** Total de cualquiera de las cuentas abiertas, para verlo en su pestaña. */
  const orderTotal = (o: Order) => receiptTotal(rowsOf(o.items, o.booking || o.delivery ? data : available).map((r) => r.line)) - (Number(o.discount) || 0)

  const newSale = () => ({
    date: today(),
    // El vendedor es quien inició sesión; no se puede elegir.
    seller: user?.name ?? '',
    sellerId: user?.id ?? '',
    ...(document.trim() && { document: document.trim() }),
    lines,
    total,
    ...(discount > 0 && !tooMuch && { discount }),
    ...(delivery && { bookingId: delivery.id, ...(applied > 0 && { advance: applied, advanceMethod: delivery.method }) }),
  })
  // El check con sonido, un momento, antes de seguir.
  const [done, setDone] = useState('')
  const celebrate = (message: string) => {
    setDone(message)
    successSound()
    return new Promise((resolve) => setTimeout(resolve, 1300))
  }
  const sell = useMutation({
    mutationFn: (order: ({ payment: Payment } | { credit: Credit }) & { orderId: number }) => {
      if ('credit' in order) {
        const { customerId, customer: name, paid, method } = order.credit
        return addSale({ ...newSale(), customerId, customer: name, payment: 'Fiado', cash: 0, qr: 0, change: 0, paid }, method, back)
      }
      const { method, cash, qr, change } = order.payment
      return addSale({ ...newSale(), customer: customer.trim() || 'Sin nombre', payment: method, cash, qr, change }, 'Efectivo', back)
    },
    onSuccess: async (sale, order) => {
      remove(order.orderId)
      for (const key of ['stock', 'customers', 'payments', 'bookings']) void client.invalidateQueries({ queryKey: [key] })
      void client.invalidateQueries({ queryKey: ['sales'] })
      // La nota sale completa: la historia de la reserva se trae mientras se ve el check.
      const id = sale.bookingId
      const history = id && client.prefetchQuery({ queryKey: ['bookings', id], queryFn: () => getBooking(id) })
      await celebrate(id ? '¡Reserva entregada!' : '¡Venta registrada!')
      await history
      setDone('')
      setReceipt(sale)
    },
    onError: (error) => {
      toast.error(error.message)
      return client.invalidateQueries({ queryKey: ['stock'] })
    },
  })

  const reservation = useMutation({
    mutationFn: ({ data: form }: { data: BookingData; orderId: number }) =>
      addBooking({ ...form, items, lines, total: receiptTotal(lines), seller: user?.name ?? '', sellerId: user?.id ?? '' }),
    onSuccess: async (saved, { orderId }) => {
      remove(orderId)
      void client.invalidateQueries({ queryKey: ['payments'] })
      void client.invalidateQueries({ queryKey: ['bookings'] })
      await celebrate(`Reserva ${saved.code} anotada`)
      setDone('')
      // Se abre la recién anotada, para mandarle el comprobante.
      return navigate('/app/reservas', { state: { booking: saved } })
    },
    onError: (error) => toast.error(error.message),
  })

  // Cambiar una reserva ya anotada: se guarda en ella, sin cobrar nada.
  const changes = useMutation({
    mutationFn: ({ id }: { id: string; orderId: number }) => weighBooking(id, { items: rows.map((r) => r.item), lines, total: receiptTotal(lines) }),
    onSuccess: (_, { id, orderId }) => {
      closeDelivery(user?.id ?? '', id)
      remove(orderId)
      toast.success('Reserva actualizada')
      void client.invalidateQueries({ queryKey: ['bookings'] })
      return navigate('/app/reservas')
    },
    onError: (error) => toast.error(error.message),
  })
  const saving = reservation.isPending || changes.isPending

  /** La cuenta entrega o cambia una reserva ya guardada: cerrarla no la borra. */
  const saved = !!(editing || delivery)
  const close = (o: Order) => {
    setViewing(false)
    if (!o.items.length) return remove(o.id)
    select(o.id)
    setDropping(true)
  }

  const ticket = (
    <>
      {(orders.length > 1 || booking || delivery) && (
        <button
          type="button"
          onClick={() => close(current)}
          className="mb-2 flex items-center gap-1 text-sm font-bold text-danger"
        >
          <Icon name="close" className="size-4" />
          {saved ? 'Cerrar (la reserva queda guardada)' : booking ? 'No reservar' : 'Quitar esta cuenta'}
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
                    <span className={cn('text-xs', line.quantity ? 'text-muted' : 'font-bold text-primary')}>
                      {line.quantity ? `${line.quantity} ${line.unit}` : later(line.unit)} × {money(line.price)}
                      {line.quantity > 0 && line.total !== Math.round(line.quantity * line.price * 100) / 100 && ` · sale ${money(line.quantity * line.price)}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold">{line.quantity ? money(receiptTotal([line])) : '—'}</span>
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
          {!booking && (
            <>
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
            </>
          )}
          <div className="rounded-card bg-linear-to-r from-primary to-accent px-4 py-3 text-on-primary shadow-lg">
            {total < subtotal && (
              <p className="flex justify-between text-sm opacity-80">
                <span>Antes</span>
                <span className="line-through">{money(subtotal)}</span>
              </p>
            )}
            <p className="flex items-center justify-between gap-2 font-bold">
              <span className="text-sm tracking-wide uppercase">{booking ? 'Total aprox.' : 'Total'}</span>
              <span className="text-3xl">{totalText(total, lines)}</span>
            </p>
            {pending && !booking && <p className="text-right text-sm font-bold">Toca lo que falta pesar</p>}
            {taken && <p className="text-right text-sm font-bold">{taken.line.name} está reservado</p>}
            {advance > 0 && (
              <div className="mt-1 border-t border-on-primary/30 pt-1">
                <p className="flex justify-between text-sm">
                  <span>Adelanto</span>
                  <span>− {money(advance)}</span>
                </p>
                {!pending && (
                  <p className="flex items-center justify-between font-bold">
                    <span className="text-sm uppercase">{back ? 'Devolver' : 'Falta cobrar'}</span>
                    <span className="text-2xl">{money(back || due)}</span>
                  </p>
                )}
              </div>
            )}
          </div>
          {booking ? (
            <Button className="w-full gap-2 py-3" disabled={saving} onClick={reserve}>
              <Icon name="calendar" /> {editing ? 'Guardar cambios' : 'Guardar reserva'}
            </Button>
          ) : (
            // Con adelanto no se fía: se cobra lo que falta.
            <div className={cn('grid gap-2', advance > 0 ? 'grid-cols-1' : 'grid-cols-[1fr_2fr]')}>
              {!advance && (
                <Button variant="secondary" className="py-3" disabled={sell.isPending || tooMuch || pending || !!taken} onClick={credit}>
                  Fiar
                </Button>
              )}
              <Button className="gap-2 py-3" disabled={sell.isPending || tooMuch || pending || !!taken} onClick={charge}>
                <Icon name={delivery && !due && !pending ? 'check' : 'dollar'} /> {delivery && !due && !pending ? 'Entregar' : 'Cobrar'}
              </Button>
            </div>
          )}
        </div>
      )}
    </>
  )

  if (isError || stock.isError || bookings.isError) return <Alert>No se pudieron cargar los productos.</Alert>
  if (isPending || stock.isPending || bookings.isPending) return <Loading />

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
              tabs={orders.map((o, i) => ({ value: String(o.id), label: o.booking && !o.editing ? 'Reserva' : o.customer.trim() || `Cuenta ${i + 1}`, icon: o.booking || o.delivery ? 'calendar' : 'cart', note: orderTotal(o) > 0 ? money(orderTotal(o)) : undefined, onClose: orders.length > 1 || o.booking || o.delivery ? () => close(o) : undefined }))}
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
                  // Para reservar no importa lo que haya hoy.
                  tag={booking ? undefined : <StockTag brief left={leftOf(p.id)} held={held[p.id]} unit={p.unit} />}
                  added={sumOf(items, p.id) > 0 ? `${sumOf(items, p.id)} ${p.unit}` : items.some((i) => i.productId === p.id) ? later(p.unit) : undefined}
                  footer={p.retail ? `${money(p.retail)} / ${p.unit}` : 'Sin precio'}
                  disabled={!p.retail || (!booking && leftOf(p.id) <= 0) || sell.isPending}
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
          <Button className="py-3 shadow-xl" disabled={sell.isPending || saving || tooMuch || (pending && !booking) || !!taken} onClick={booking ? reserve : charge}>
            <span className="flex w-full items-center justify-between gap-2">
              <span>{editing ? 'Guardar' : booking ? 'Reservar' : delivery && !due && !pending ? 'Entregar' : 'Cobrar'}</span>
              <span className="text-lg">{booking || pending ? totalText(total, lines) : money(due)}</span>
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
          available={booking ? Infinity : amount(leftOf(picking.product.id) + (picking.item?.quantity ?? 0))}
          held={booking ? 0 : held[picking.product.id]}
          already={amount(sumOf(items, picking.product.id) - (picking.item?.quantity ?? 0))}
          special={picking.item?.special}
          charged={picking.item?.charged}
          booking={booking}
          onSave={(quantity, special, charged) => {
            save(picking.product.id, quantity, special, charged, picking.item?.key)
            setPicking(null)
          }}
          onClose={() => setPicking(null)}
        />
      )}
      {dropping && (
        <ConfirmDialog
          title={saved ? '¿Cerrar sin guardar?' : '¿Quitar esta cuenta?'}
          message={saved ? 'La reserva no se borra' : money(total)}
          confirmLabel={saved ? 'Cerrar' : 'Quitar'}
          onConfirm={() => {
            remove(current.id)
            setDropping(false)
          }}
          onClose={() => setDropping(false)}
        />
      )}
      {charging && (
        <CheckoutModal
          total={due}
          qrCode={<PayQr />}
          onConfirm={(payment) => {
            setCharging(false)
            primeSound()
            sell.mutate({ payment, orderId: current.id })
          }}
          onClose={() => setCharging(false)}
        />
      )}
      {reserving && (
        <BookingModal
          total={total}
          lines={lines}
          busy={reservation.isPending}
          onConfirm={(form) => {
            setReserving(false)
            primeSound()
            reservation.mutate({ data: form, orderId: current.id })
          }}
          onClose={() => setReserving(false)}
        />
      )}
      {crediting && (
        <CreditModal
          total={total}
          onConfirm={(credit) => {
            setCrediting(false)
            primeSound()
            sell.mutate({ credit, orderId: current.id })
          }}
          onClose={() => setCrediting(false)}
        />
      )}
      {(done || ((sell.isPending || reservation.isPending) && !receipt)) && <SavingScreen done={done} />}
      {receipt && <ReceiptModal receipt={full!} onClose={() => setReceipt(null)} />}
    </div>
    </div>
  )
}
