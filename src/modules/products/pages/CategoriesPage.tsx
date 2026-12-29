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
import { listCategories, listProducts, saveCategories, saveHiddenCategories } from '../productsApi'
import type { Product } from '../types'
import { useHiddenCategories } from '../useHiddenCategories'

export function CategoriesPage() {
  /** `name` vacío = categoría nueva. */
  const [editing, setEditing] = useState<{ name: string } | null>(null)
  const client = useQueryClient()
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const hidden = useHiddenCategories()
  const toggle = useMutation({
    mutationFn: (name: string) => saveHiddenCategories(categories.data ?? [], hidden.includes(name) ? hidden.filter((n) => n !== name) : [...hidden, name]),
    onSuccess: (_, name) => {
      toast.success(hidden.includes(name) ? `${name} habilitada` : `${name} deshabilitada`)
      return client.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (error) => toast.error(error.message),
  })

  if (categories.isError || products.isError) return <Alert>No se pudieron cargar las categorías.</Alert>
  if (categories.isPending || products.isPending) return <Loading />

  const names = categories.data
  const inCategory = (name: string) => products.data.filter((p) => p.category === name)
  const done = (message: string) => {
    toast.success(message)
    setEditing(null)
    return Promise.all([client.invalidateQueries({ queryKey: ['categories'] }), client.invalidateQueries({ queryKey: ['products'] })])
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Categorías" value={names.length - hidden.length} caption="activas">
        <Button variant="secondary" onClick={() => setEditing({ name: '' })}>
          Nueva categoría
        </Button>
      </HeroBanner>

      <DataTable
        title="Lista"
        rows={names}
        rowKey={(name) => name}
        columns={[
          { header: 'Nombre', value: (name) => name },
          { header: 'Productos', wide: true, value: (name) => String(inCategory(name).length) },
          {
            header: 'Estado',
            value: (name) => (hidden.includes(name) ? 'Deshabilitada' : 'Activa'),
            render: (name) => <Badge tone={hidden.includes(name) ? 'danger' : 'success'}>{hidden.includes(name) ? 'Deshabilitada' : 'Activa'}</Badge>,
          },
        ]}
        actions={(name) => [
          { label: `Editar ${name}`, icon: 'edit', onClick: () => setEditing({ name }) },
          hidden.includes(name)
            ? { label: `Habilitar ${name}`, icon: 'power', onClick: () => toggle.mutate(name) }
            : { label: `Deshabilitar ${name}`, icon: 'power', tone: 'danger', onClick: () => toggle.mutate(name) },
        ]}
        searchPlaceholder="Buscar categoría"
      />

      {editing && (
        <CategoryModal
          current={editing.name}
          names={names}
          hidden={hidden}
          products={inCategory(editing.name)}
          onSaved={() => done('Categoría guardada')}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}

function CategoryModal({ current, names, hidden, products, onSaved, onClose }: { current: string; names: string[]; hidden: string[]; products: Product[]; onSaved: () => void; onClose: () => void }) {
  const [name, setName] = useState(current)
  const [tried, setTried] = useState(false)
  const value = name.trim()
  const repeated = names.some((n) => n !== current && n.toLowerCase() === value.toLowerCase())
  const error = !value ? 'Escribe el nombre' : repeated ? 'Ya existe' : undefined
  const save = useMutation({
    mutationFn: () =>
      saveCategories(
        current ? names.map((n) => (n === current ? value : n)) : [...names, value],
        value === current ? [] : products.map((p) => ({ ...p, category: value })),
        // Si estaba deshabilitada, sigue así con su nombre nuevo.
        hidden.map((n) => (n === current ? value : n)),
      ),
    onSuccess: onSaved,
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!error) save.mutate()
  }

  return (
    <Modal title={current ? 'Editar categoría' : 'Nueva categoría'} icon="grid" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nombre" icon="grid" required error={tried ? error : undefined}>
          {(field) => <Input {...field} maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />}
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
