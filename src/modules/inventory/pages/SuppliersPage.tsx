import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { DataTable } from '@/components/organisms/DataTable'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'
import { listSuppliers, saveSupplier } from '../purchasesApi'
import type { Supplier } from '../types'

export function SuppliersPage() {
  /** `id` vacío = proveedor nuevo. */
  const [editing, setEditing] = useState<Supplier | null>(null)
  const client = useQueryClient()
  const { data = [], isPending, isError } = useQuery({ queryKey: ['suppliers'], queryFn: listSuppliers })
  const done = (message: string) => {
    toast.success(message)
    setEditing(null)
    return client.invalidateQueries({ queryKey: ['suppliers'] })
  }
  const toggle = useMutation({
    mutationFn: (s: Supplier) => saveSupplier({ ...s, disabled: !s.disabled }),
    onSuccess: (_, s) => done(s.disabled ? `${s.name} habilitado` : `${s.name} deshabilitado`),
    onError: (error) => toast.error(error.message),
  })

  return (
    <div className="space-y-4">
      <HeroBanner label="Proveedores" value={data.filter((s) => !s.disabled).length} caption="activos">
        <Button variant="secondary" onClick={() => setEditing({ id: '', name: '', phone: '' })}>
          Nuevo proveedor
        </Button>
      </HeroBanner>

      {isError ? (
        <Alert>No se pudieron cargar los proveedores.</Alert>
      ) : isPending ? (
        <Loading />
      ) : (
        <DataTable
          title="Lista"
          rows={data}
          rowKey={(s) => s.id}
          columns={[
            { header: 'Nombre', value: (s) => s.name },
            { header: 'Celular', value: (s) => s.phone || '—' },
            {
              header: 'Estado',
              wide: true,
              value: (s) => (s.disabled ? 'Deshabilitado' : 'Activo'),
              render: (s) => <Badge tone={s.disabled ? 'danger' : 'success'}>{s.disabled ? 'Deshabilitado' : 'Activo'}</Badge>,
            },
          ]}
          actions={(s) => [
            { label: `Editar ${s.name}`, icon: 'edit', onClick: () => setEditing(s) },
            s.disabled
              ? { label: `Habilitar ${s.name}`, icon: 'power', onClick: () => toggle.mutate(s) }
              : { label: `Deshabilitar ${s.name}`, icon: 'power', tone: 'danger', onClick: () => toggle.mutate(s) },
          ]}
          searchPlaceholder="Buscar proveedor"
          exportName="Proveedores"
        />
      )}

      {editing && <SupplierModal supplier={editing} onSaved={() => done('Proveedor guardado')} onClose={() => setEditing(null)} />}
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
