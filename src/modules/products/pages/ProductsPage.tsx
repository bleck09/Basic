import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { EmptyState } from '@/components/molecules/EmptyState'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { DataTable } from '@/components/organisms/DataTable'
import type { CardInfo, Column } from '@/components/organisms/dataTypes'
import { can } from '@/config/permissions'
import { money } from '@/lib/money'
import { toast } from '@/lib/toast'
import { useAuth } from '@/modules/auth/useAuth'
import { listProducts, loadStarter, removeProduct } from '../productsApi'
import { emptyProduct, type Product } from '../types'
import { PricesModal } from './PricesModal'
import { ProductModal } from './ProductModal'

const price = (value: number, unit: string) => (value ? `${money(value)} / ${unit}` : 'Sin precio')

const columns: Column<Product>[] = [
  { header: 'Categoría', value: (p) => p.category },
  { header: 'Por menor', value: (p) => price(p.retail, p.unit) },
  { header: 'Por mayor', value: (p) => price(p.wholesale, p.unit) },
  { header: 'Mayor desde', value: (p) => `${p.wholesaleFrom} ${p.unit}` },
]

const card = (p: Product): CardInfo => ({
  image: p.picture,
  title: p.name,
  subtitle: p.wholesale ? `${p.category} · Mayor ${money(p.wholesale)} desde ${p.wholesaleFrom} ${p.unit}` : p.category,
  value: price(p.retail, p.unit),
  badge: p.active ? undefined : <Badge tone="danger">Agotado</Badge>,
  tags: p.active ? undefined : [<Badge key="agotado" tone="danger">Agotado</Badge>],
  stats: [
    { icon: 'tag', label: 'Menor', value: price(p.retail, p.unit) },
    { icon: 'tag', label: `Mayor ≥ ${p.wholesaleFrom} ${p.unit}`, value: price(p.wholesale, p.unit) },
  ],
  details: [{ icon: 'tag', text: p.category }],
})

type Dialog = { type: 'edit' | 'delete'; product: Product } | { type: 'prices' } | null

export function ProductsPage() {
  const { user } = useAuth()
  const manage = can(user?.role, 'products.manage')
  const [dialog, setDialog] = useState<Dialog>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return client.invalidateQueries({ queryKey: ['products'] })
  }
  const remove = useMutation({ mutationFn: (p: Product) => removeProduct(p.id), onSuccess: () => done('Producto eliminado') })
  const starter = useMutation({ mutationFn: loadStarter, onSuccess: () => done('Lista cargada: falta poner los precios'), onError: (e) => toast.error(e.message) })

  return (
    <div className="space-y-4">
      <HeroBanner label="Catálogo" value={data.filter((p) => p.active).length} caption="productos disponibles">
        {manage && (
          <ButtonGroup>
            <Button variant="secondary" onClick={() => setDialog({ type: 'edit', product: emptyProduct })}>
              Nuevo producto
            </Button>
            <Button variant="secondary" disabled={!data.length} onClick={() => setDialog({ type: 'prices' })}>
              Precios de hoy
            </Button>
          </ButtonGroup>
        )}
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar los productos.</Alert>
      ) : isPending ? (
        <Loading />
      ) : !data.length ? (
        <EmptyState title="Todavía no hay productos" icon="box">
          {manage && (
            <Button disabled={starter.isPending} onClick={() => starter.mutate()}>
              Cargar cortes de cerdo
            </Button>
          )}
        </EmptyState>
      ) : (
        <DataTable
          title="Productos"
          columns={columns}
          rows={data}
          rowKey={(p) => p.id}
          card={card}
          cardHeader="Producto"
          exportName="Productos"
          searchPlaceholder="Buscar producto"
          actions={
            manage
              ? (p) => [
                  { label: 'Editar', icon: 'edit', onClick: () => setDialog({ type: 'edit', product: p }) },
                  { label: 'Eliminar', icon: 'trash', tone: 'danger', onClick: () => setDialog({ type: 'delete', product: p }) },
                ]
              : undefined
          }
          tabs={[
            { label: 'Disponibles', match: (p) => p.active },
            { label: 'Agotados', match: (p) => !p.active },
          ]}
        />
      )}

      {dialog?.type === 'edit' && <ProductModal product={dialog.product} onSaved={() => done('Producto guardado')} onClose={() => setDialog(null)} />}
      {dialog?.type === 'prices' && <PricesModal products={data} onSaved={() => done('Precios actualizados')} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="¿Eliminar producto?"
          message={dialog.product.name}
          confirmLabel="Eliminar"
          confirmIcon="trash"
          busy={remove.isPending}
          error={remove.error?.message}
          onConfirm={() => remove.mutate(dialog.product)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}
