import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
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
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'
import { listSuppliers, removeSupplier, saveSupplier } from '../purchasesApi'
import type { Supplier } from '../types'

type Dialog = { type: 'edit' | 'delete'; supplier: Supplier } | null

export function SuppliersPage() {
  const [dialog, setDialog] = useState<Dialog>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['suppliers'], queryFn: listSuppliers })
  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return client.invalidateQueries({ queryKey: ['suppliers'] })
  }
  const remove = useMutation({ mutationFn: (s: Supplier) => removeSupplier(s.id), onSuccess: () => done('Proveedor eliminado') })

  return (
    <div className="space-y-4">
      <HeroBanner label="Proveedores" value={data.length} caption="registrados">
        <Button variant="secondary" onClick={() => setDialog({ type: 'edit', supplier: { id: '', name: '', phone: '' } })}>
          Nuevo proveedor
        </Button>
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar los proveedores.</Alert>
      ) : isPending ? (
        <Loading />
      ) : (
        <Card title="Lista">
          {!data.length ? (
            <EmptyState title="Sin proveedores" icon="user" />
          ) : (
            <ul className="divide-y divide-border">
              {data.map((s) => (
                <li key={s.id} className="flex items-center gap-2 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{s.name}</span>
                    <span className="text-xs text-muted">{s.phone || 'Sin celular'}</span>
                  </span>
                  <IconButton icon="edit" label={`Editar ${s.name}`} onClick={() => setDialog({ type: 'edit', supplier: s })} />
                  <IconButton icon="trash" tone="danger" label={`Eliminar ${s.name}`} onClick={() => setDialog({ type: 'delete', supplier: s })} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {dialog?.type === 'edit' && <SupplierModal supplier={dialog.supplier} onSaved={() => done('Proveedor guardado')} onClose={() => setDialog(null)} />}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title="¿Eliminar proveedor?"
          message={dialog.supplier.name}
          confirmLabel="Eliminar"
          confirmIcon="trash"
          busy={remove.isPending}
          error={remove.error?.message}
          onConfirm={() => remove.mutate(dialog.supplier)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}

function SupplierModal({ supplier, onSaved, onClose }: { supplier: Supplier; onSaved: () => void; onClose: () => void }) {
  const [data, setData] = useState(supplier)
  const [tried, setTried] = useState(false)
  const save = useMutation({ mutationFn: saveSupplier, onSuccess: onSaved })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (data.name.trim()) save.mutate({ ...data, name: data.name.trim() })
  }

  return (
    <Modal title={supplier.id ? 'Editar proveedor' : 'Nuevo proveedor'} icon="user" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nombre" icon="user" required error={tried && !data.name.trim() ? 'Escribe el nombre' : undefined}>
          {(field) => <Input {...field} maxLength={60} value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} />}
        </FormField>
        <FormField label="Celular" icon="phone">
          {(field) => <Input {...field} only="number" maxLength={15} value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })} />}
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
