import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FROM_LIST } from '@/app/router/useAppHistory'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { RecordList } from '@/components/organisms/RecordList'
import { VoidModal } from '@/components/organisms/VoidModal'
import { shortDate, today } from '@/lib/dates'
import { money } from '@/lib/money'
import type { TableData } from '@/lib/exportTable'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { ProductThumb } from '@/modules/products/ProductThumb'
import { listProducts } from '@/modules/products/productsApi'
import { listPurchases, voidPurchase } from '../purchasesApi'
import type { Purchase } from '../types'
import { PurchaseDetail } from './PurchaseDetail'

const items = (p: Purchase) => p.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ')

const exportData = (purchases: Purchase[]): TableData => ({
  title: 'Compras',
  headers: ['Fecha', 'Proveedor', 'Entró', 'Pagado', 'Estado', 'Motivo'],
  rows: purchases.map((p) => [shortDate(p.date), p.supplier, items(p), money(p.total), p.voided ? 'Anulada' : 'Registrada', p.voidReason ?? '']),
})

export function PurchasesPage() {
  const navigate = useNavigate()
  // La compra que se está viendo o anulando.
  const [viewing, setViewing] = useState<Purchase | null>(null)
  const [voiding, setVoiding] = useState<Purchase | null>(null)
  const client = useQueryClient()
  const { user } = useAuth()
  // Solo para las fotos; si fallan, la lista se ve igual.
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts }).data ?? []
  const thumb = (p: Purchase) => <ProductThumb product={products.find((product) => product.id === p.lines[0]?.productId)} />
  const { data = [], isPending, isError } = useQuery({ queryKey: ['purchases'], queryFn: listPurchases })
  const month = today().slice(0, 7)
  const spent = data.filter((p) => !p.voided && p.date.startsWith(month)).reduce((total, p) => total + p.total, 0)

  const done = (message: string) => {
    toast.success(message)
    setVoiding(null)
    return Promise.all([client.invalidateQueries({ queryKey: ['purchases'] }), client.invalidateQueries({ queryKey: ['stock'] })])
  }
  const cancel = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => voidPurchase(id, reason, user?.name ?? ''),
    onSuccess: () => done('Compra anulada'),
  })

  return (
    <div className="space-y-4">
      <HeroBanner label="Comprado este mes" value={money(spent)}>
        <Button variant="secondary" onClick={() => navigate('nueva', FROM_LIST)}>
          Nueva compra
        </Button>
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar las compras.</Alert>
      ) : isPending ? (
        <Loading />
      ) : !data.length ? (
        <EmptyState title="Sin compras" icon="bag" />
      ) : (
        <RecordList
          items={data}
          tabs={['Registradas', 'Anuladas']}
          noun="compra"
          exportData={exportData}
          onOpen={setViewing}
          row={(p) => ({
            key: p.id,
            thumb: thumb(p),
            more: p.lines.length - 1,
            title: p.supplier,
            subtitle: shortDate(p.date),
            note: p.voidReason,
            amount: money(p.total),
            voided: p.voided,
            search: `${p.supplier} ${shortDate(p.date)} ${items(p)}`,
          })}
        />
      )}

      {viewing && (
        <PurchaseDetail
          purchase={viewing}
          products={products}
          onEdit={() => navigate(`${viewing.id}/editar`, FROM_LIST)}
          onVoid={() => {
            setVoiding(viewing)
            setViewing(null)
          }}
          onClose={() => setViewing(null)}
        />
      )}
      {voiding && (
        <VoidModal
          title={`Anular compra · ${money(voiding.total)}`}
          reasons={['Devolví la carne', 'Me equivoqué']}
          busy={cancel.isPending}
          error={cancel.error?.message}
          onConfirm={(reason) => cancel.mutate({ id: voiding.id, reason })}
          onClose={() => {
            cancel.reset()
            setVoiding(null)
          }}
        />
      )}
    </div>
  )
}
