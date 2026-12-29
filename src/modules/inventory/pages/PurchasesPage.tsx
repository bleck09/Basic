import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { DataTable } from '@/components/organisms/DataTable'
import type { CardInfo } from '@/components/organisms/dataTypes'
import { shortDate, today } from '@/lib/dates'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { listPurchases, voidPurchase } from '../purchasesApi'
import type { Purchase } from '../types'
import { PurchaseModal } from './PurchaseModal'

const items = (p: Purchase) => p.lines.map((l) => `${l.quantity} ${l.unit} ${l.name}`).join(', ')

const card = (p: Purchase): CardInfo => ({
  title: p.supplier,
  icon: 'bag',
  subtitle: shortDate(p.date),
  value: money(p.total),
  badge: p.voided ? <Badge tone="danger">Anulada</Badge> : undefined,
  tags: p.voided
    ? [
        <Badge key="voided" tone="danger">
          Anulada
        </Badge>,
      ]
    : undefined,
  stats: [{ icon: 'dollar', label: 'Pagado', value: money(p.total) }],
  details: [
    { icon: 'box', text: items(p) },
    { icon: 'calendar', text: shortDate(p.date) },
  ],
})

export function PurchasesPage() {
  const [creating, setCreating] = useState(false)
  const [voiding, setVoiding] = useState<Purchase | null>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['purchases'], queryFn: listPurchases })
  const month = today().slice(0, 7)
  const spent = data.filter((p) => !p.voided && p.date.startsWith(month)).reduce((total, p) => total + p.total, 0)

  const done = (message: string) => {
    toast.success(message)
    setCreating(false)
    setVoiding(null)
    return Promise.all([client.invalidateQueries({ queryKey: ['purchases'] }), client.invalidateQueries({ queryKey: ['stock'] })])
  }
  const cancel = useMutation({ mutationFn: (p: Purchase) => voidPurchase(p.id), onSuccess: () => done('Compra anulada') })

  return (
    <div className="space-y-4">
      <HeroBanner label="Comprado este mes" value={money(spent)}>
        <Button variant="secondary" onClick={() => setCreating(true)}>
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
        <DataTable
          title="Compras"
          rows={data}
          rowKey={(p) => p.id}
          columns={[
            { header: 'Fecha', value: (p) => shortDate(p.date) },
            { header: 'Proveedor', value: (p) => p.supplier },
            { header: 'Entró', value: items },
            { header: 'Pagado', value: (p) => money(p.total) },
            { header: 'Estado', value: (p) => (p.voided ? 'Anulada' : 'Registrada') },
          ]}
          card={card}
          cardHeader="Compra"
          actions={(p) => (p.voided ? [] : [{ label: 'Anular', icon: 'trash', tone: 'danger', onClick: () => setVoiding(p) }])}
          exportName="Compras"
          searchPlaceholder="Buscar compra"
        />
      )}

      {creating && <PurchaseModal onSaved={() => done('Compra registrada')} onClose={() => setCreating(false)} />}
      {voiding && (
        <ConfirmDialog
          title="¿Anular compra?"
          message={`${voiding.supplier} · ${money(voiding.total)}`}
          confirmLabel="Anular"
          busy={cancel.isPending}
          error={cancel.error?.message}
          onConfirm={() => cancel.mutate(voiding)}
          onClose={() => setVoiding(null)}
        />
      )}
    </div>
  )
}
