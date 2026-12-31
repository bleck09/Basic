import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Alert } from '@/components/atoms/Alert'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Loading } from '@/components/molecules/Loading'
import { Pagination } from '@/components/molecules/Pagination'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { HeaderFigure, SearchHeader } from '@/components/organisms/SearchHeader'
import { VoidModal } from '@/components/organisms/VoidModal'
import { receiptTotal } from '@/lib/receipt'
import { useEveryMinute } from '@/lib/useEveryMinute'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import type { PayMethod } from '@/modules/credits/types'
import { listProducts } from '@/modules/products/productsApi'
import { ProductThumb } from '@/modules/products/ProductThumb'
import { QuantityModal } from '@/modules/sales/pages/QuantityModal'
import { lineFor } from '@/modules/sales/types'
import { closeDelivery, openAccount } from '@/modules/sales/useOrders'
import { cancelBooking, keptDays, listBookings, weighBooking } from '../bookingsApi'
import { dueToday, lateness, matches, paidAll, priced, totalText, when, type Booking } from '../types'
import { LateBadge } from '../LateBadge'
import { ToBuy } from '../ToBuy'
import { BookingDetail } from './BookingDetail'

const empty = { pending: 'Sin reservas', delivered: 'Nada entregado', voided: 'Nada anulado' }

export function BookingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const client = useQueryClient()
  const [tab, setTab] = useState<Booking['status']>('pending')
  // Recién anotada en Vender: llega abierta.
  const [viewing, setViewing] = useState<Booking | null>(useLocation().state?.booking ?? null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(12)
  useEveryMinute()
  const [voiding, setVoiding] = useState<Booking | null>(null)
  const [weighing, setWeighing] = useState<number | null>(null)
  const [removing, setRemoving] = useState<number | null>(null)
  const { data: saved = [], isPending, isError } = useQuery({ queryKey: ['bookings'], queryFn: listBookings })
  // Para las fotos y los precios de hoy; si fallan, se ve con lo guardado.
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts }).data ?? []
  const data = saved.map((b) => priced(b, products))
  // La abierta, también a precio de hoy.
  const opened = viewing && priced(viewing, products)
  const count = (status: Booking['status']) => data.filter((b) => b.status === status).length
  // Las pendientes, por cuándo toca; lo ya cerrado, lo último primero.
  // Al buscar se mira en todas, sin importar la pestaña.
  const shown = data.filter((b) => (search.trim() ? matches(b, search) : b.status === tab))
  if (tab !== 'pending') shown.reverse()
  const current = Math.min(page, Math.max(Math.ceil(shown.length / pageSize) - 1, 0))

  const cancel = useMutation({
    mutationFn: ({ id, reason, refund }: { id: string; reason: string; refund: PayMethod | null }) =>
      cancelBooking(id, reason, { seller: user?.name ?? '', sellerId: user?.id ?? '' }, refund),
    onSuccess: (_, { id }) => {
      closeDelivery(user?.id ?? '', id)
      toast.success('Reserva anulada')
      setVoiding(null)
      void client.invalidateQueries({ queryKey: ['payments'] })
      return client.invalidateQueries({ queryKey: ['bookings'] })
    },
  })

  const change = useMutation({
    mutationFn: (booking: Booking) => weighBooking(booking.id, { items: booking.items, lines: booking.lines, total: booking.total }),
    onSuccess: (_, booking) => {
      // Si ya estaba abierta en Vender, se vuelve a armar con lo guardado.
      closeDelivery(user?.id ?? '', booking.id)
      setViewing(booking)
      setWeighing(null)
      setRemoving(null)
      return client.invalidateQueries({ queryKey: ['bookings'] })
    },
    onError: (error) => toast.error(error.message),
  })
  const item = weighing === null ? undefined : viewing?.items[weighing]
  const product = products.find((p) => p.id === item?.productId)
  /** La cantidad de un corte puede cambiar el precio por mayor de sus otras líneas. */
  const keep = (items: Booking['items'], lines: Booking['lines'], productId: string) => {
    if (!viewing) return
    const cut = products.find((p) => p.id === productId)
    const sameCut = items.filter((i) => i.productId === productId).reduce((sum, i) => sum + i.quantity, 0)
    const next = lines.map((l, n) => (cut && items[n].productId === productId ? lineFor(cut, items[n].quantity, items[n].special, sameCut, items[n].charged) : l))
    change.mutate({ ...viewing, items, lines: next, total: receiptTotal(next) })
  }
  const save = (quantity: number, special?: number, charged?: number) => {
    if (!viewing || !item) return
    keep(viewing.items.map((i, n) => (n === weighing ? { ...i, quantity, special, charged } : i)), viewing.lines, item.productId)
  }
  const drop = () => {
    if (!viewing || removing === null) return
    const rest = <T,>(list: T[]) => list.filter((_, n) => n !== removing)
    keep(rest(viewing.items), rest(viewing.lines), viewing.items[removing].productId)
  }

  /** Se arma en la pantalla de vender: ahí se eligen los cortes y se pesan. */
  const create = () => {
    openAccount(user?.id ?? '', { booking: true })
    void navigate('/app/vender')
  }
  const edit = ({ id, items, customer }: Booking) => {
    openAccount(user?.id ?? '', { items, customer, booking: true, editing: id })
    void navigate('/app/vender')
  }
  const deliver = ({ id, items, customer, advance, method }: Booking) => {
    openAccount(user?.id ?? '', { items, customer: customer, delivery: { id, advance, method } })
    void navigate('/app/vender')
  }

  return (
    <div className="space-y-4">
      <SearchHeader
        search={search}
        onSearch={(value) => {
          setSearch(value)
          setPage(0)
        }}
        placeholder="Número, nombre o celular"
        label="Estado"
        value={tab}
        onChange={(value) => {
          setSearch('')
          setTab(value)
          setPage(0)
        }}
        tabs={[
          { value: 'pending', label: 'Pendientes', count: count('pending'), icon: 'clock' },
          { value: 'delivered', label: 'Entregadas', count: count('delivered'), icon: 'bag' },
          { value: 'voided', label: 'Anuladas', count: count('voided'), icon: 'ban' },
        ]}
        actions={
          <Button className="gap-2 rounded-full! font-bold! max-sm:gap-1 max-sm:px-3! max-sm:py-1! max-sm:text-xs!" onClick={create}>
            <Icon name="plus" /> Nueva
          </Button>
        }
      >
        <HeaderFigure label="Para hoy" value={dueToday(data).length} caption={`${count('pending')} ${count('pending') === 1 ? 'pendiente' : 'pendientes'}`} />
      </SearchHeader>

      {!search.trim() && tab === 'pending' && <ToBuy />}
      {!search.trim() && tab !== 'pending' && <p className="text-center text-xs text-muted">Últimos {keptDays} días. Las anteriores están en Ventas.</p>}

      {isError ? (
        <Alert>No se pudieron cargar las reservas.</Alert>
      ) : isPending ? (
        <Loading />
      ) : !shown.length ? (
        <EmptyState title={search.trim() ? 'No se encontró' : empty[tab]} icon="calendar" />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {shown.slice(current * pageSize, (current + 1) * pageSize).map((b) => (
            <li key={b.id}>
              <button type="button" onClick={() => setViewing(b)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-bg">
                <ProductThumb product={products.find((p) => p.id === b.lines[0]?.productId)} />
                {/* Solo lo que ayuda a encontrarla y decidir; lo demás, al abrirla. */}
                <span className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-3">
                  <span className="block min-w-0">
                    <span className="block truncate font-bold">
                      {b.customer} {b.code && <span className="text-xs font-semibold text-muted">{b.code}</span>}
                    </span>
                    <span className="block text-xs font-bold text-primary">{when(b)}</span>
                  </span>
                  {/* La pestaña ya dice si está pendiente, entregada o anulada; al buscar se mezclan. */}
                  <span className="mt-1 flex flex-wrap gap-1 empty:hidden sm:mt-0 sm:gap-2">
                    {b.status === 'pending' && b.advance > 0 && <Badge tone="success">{paidAll(b) ? 'Pagado' : 'Adelanto'}</Badge>}
                    <LateBadge booking={b} />
                    {search.trim() && b.status !== 'pending' && <Badge tone={b.status === 'delivered' ? 'success' : 'danger'}>{b.status === 'delivered' ? 'Entregada' : 'Anulada'}</Badge>}
                    {search.trim() && b.status === 'pending' && !lateness(b) && <Badge>Pendiente</Badge>}
                  </span>
                </span>
                <span className={b.status === 'voided' ? 'shrink-0 text-right font-bold text-muted line-through sm:w-24' : 'shrink-0 text-right font-bold sm:w-24'}>{totalText(b.total, b.lines)}</span>
                <Icon name="next" className="size-4 shrink-0 text-muted" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {shown.length > 0 && (
        <Pagination
          page={current}
          pageSize={pageSize}
          total={shown.length}
          onPage={setPage}
          onPageSize={(size) => {
            setPageSize(size)
            setPage(0)
          }}
        />
      )}

      {opened && (
        <BookingDetail
          booking={opened}
          before={saved.find((b) => b.id === opened.id)?.lines}
          products={products}
          onDeliver={() => deliver(opened)}
          onWeigh={setWeighing}
          onRemove={setRemoving}
          onEdit={() => edit(opened)}
          onVoid={() => {
            setVoiding(opened)
            setViewing(null)
          }}
          onClose={() => setViewing(null)}
        />
      )}
      {item && product && (
        <QuantityModal
          product={product}
          current={item.quantity}
          // El inventario se revisa al cobrar.
          available={Infinity}
          special={item.special}
          charged={item.charged}
          onSave={save}
          onClose={() => setWeighing(null)}
        />
      )}
      {viewing && removing !== null && (
        <ConfirmDialog title="¿Quitar de la reserva?" message={viewing.lines[removing]?.name ?? ''} confirmLabel="Quitar" onConfirm={drop} onClose={() => setRemoving(null)} />
      )}
      {voiding && (
        <VoidModal
          title={`Anular reserva · ${voiding.customer}`}
          reasons={['Ya no quiere', 'No vino', 'Me equivoqué']}
          // Con adelanto hay que decir qué pasa con esa plata.
          refund={voiding.advance > 0 ? voiding.advance : undefined}
          busy={cancel.isPending}
          error={cancel.error?.message}
          onConfirm={(reason, refund) => cancel.mutate({ id: voiding.id, reason, refund })}
          onClose={() => {
            cancel.reset()
            setVoiding(null)
          }}
        />
      )}
    </div>
  )
}
