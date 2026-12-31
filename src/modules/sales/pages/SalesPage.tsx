import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { DateRangePicker, type DateRange } from '@/components/molecules/DatePicker'
import { EmptyState } from '@/components/molecules/EmptyState'
import { Loading } from '@/components/molecules/Loading'
import { ReceiptModal } from '@/components/organisms/ReceiptModal'
import { HeaderFigure } from '@/components/organisms/SearchHeader'
import { VoidModal } from '@/components/organisms/VoidModal'
import { today } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { listProducts } from '@/modules/products/productsApi'
import { listSales, voidSale } from '../salesApi'
import { totals, type Sale } from '../types'
import { SaleDetail } from './SaleDetail'
import { useBookingHistory } from '../useBookingHistory'
import { SaleList } from './SaleList'

export function SalesPage() {
  const day = today()
  const [range, setRange] = useState<DateRange>({ from: day, to: day })
  const [viewing, setViewing] = useState<Sale | null>(null)
  const [receipt, setReceipt] = useState<Sale | null>(null)
  const full = useBookingHistory(receipt)
  const [voiding, setVoiding] = useState<Sale | null>(null)
  const client = useQueryClient()
  const { user } = useAuth()
  // Solo para las fotos; si fallan, la lista se ve igual.
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts }).data ?? []
  const { data = [], isPending, isError } = useQuery({ queryKey: ['sales', range.from, range.to], queryFn: () => listSales(range.from, range.to), placeholderData: keepPreviousData })
  const sum = totals(data)
  const cancel = useMutation({
    mutationFn: ({ sale, reason }: { sale: Sale; reason: string }) => voidSale(sale.number, reason, user?.name ?? ''),
    onSuccess: () => {
      toast.success('Venta anulada')
      setVoiding(null)
      void client.invalidateQueries({ queryKey: ['stock'] })
      void client.invalidateQueries({ queryKey: ['bookings'] })
      return client.invalidateQueries({ queryKey: ['sales'] })
    },
  })

  return (
    <div className="space-y-4">
      <SaleList
        sales={data}
        products={products}
        onOpen={setViewing}
        header={
          <>
            <HeaderFigure label="Vendido" value={money(sum.total)} caption={`${sum.count} ${sum.count === 1 ? 'venta' : 'ventas'}`} />
            <div className="text-text">
              <DateRangePicker value={range} onChange={setRange} />
            </div>
          </>
        }
        status={isError ? <Alert>No se pudieron cargar las ventas.</Alert> : isPending ? <Loading /> : !data.length ? <EmptyState title="Sin ventas" icon="cart" /> : undefined}
      />

      {viewing && (
        <SaleDetail
          sale={viewing}
          products={products}
          onReceipt={() => {
            setReceipt(viewing)
            setViewing(null)
          }}
          onVoid={() => {
            setVoiding(viewing)
            setViewing(null)
          }}
          onClose={() => setViewing(null)}
        />
      )}
      {receipt && <ReceiptModal receipt={full!} onClose={() => setReceipt(null)} />}
      {voiding && (
        <VoidModal
          title={`Anular ${voiding.number} · ${money(voiding.total)}`}
          reasons={['Devolución', 'Me equivoqué']}
          busy={cancel.isPending}
          error={cancel.error?.message}
          onConfirm={(reason) => cancel.mutate({ sale: voiding, reason })}
          onClose={() => setVoiding(null)}
        />
      )}
    </div>
  )
}
