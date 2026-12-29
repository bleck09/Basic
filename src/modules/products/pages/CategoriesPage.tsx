import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { IconButton } from '@/components/atoms/IconButton'
import { Input } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { FormField } from '@/components/molecules/FormField'
import { HeroBanner } from '@/components/molecules/HeroBanner'
import { Loading } from '@/components/molecules/Loading'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Modal } from '@/components/organisms/Modal'
import { toast } from '@/lib/toast'
import { listCategories, listProducts, saveCategories } from '../productsApi'
import type { Product } from '../types'

/** `name` vacío = categoría nueva. */
type Dialog = { type: 'edit' | 'delete'; name: string } | null

export function CategoriesPage() {
  const [dialog, setDialog] = useState<Dialog>(null)
  const client = useQueryClient()
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const products = useQuery({ queryKey: ['products'], queryFn: listProducts })

  if (categories.isError || products.isError) return <Alert>No se pudieron cargar las categorías.</Alert>
  if (categories.isPending || products.isPending) return <Loading />

  const names = categories.data
  const inCategory = (name: string) => products.data.filter((p) => p.category === name)
  const done = (message: string) => {
    toast.success(message)
    setDialog(null)
    return Promise.all([client.invalidateQueries({ queryKey: ['categories'] }), client.invalidateQueries({ queryKey: ['products'] })])
  }
  const askDelete = (name: string) => {
    const used = inCategory(name).length
    if (used) toast.error(`Tiene ${used} ${used === 1 ? 'producto' : 'productos'}. Cámbialos primero.`)
    else setDialog({ type: 'delete', name })
  }

  return (
    <div className="space-y-4">
      <HeroBanner label="Categorías" value={names.length} caption="en tu catálogo">
        <Button variant="secondary" onClick={() => setDialog({ type: 'edit', name: '' })}>
          Nueva categoría
        </Button>
      </HeroBanner>

      <Card title="Lista">
        <ul className="divide-y divide-border">
          {names.map((name) => (
            <li key={name} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{name}</span>
                <span className="text-xs text-muted">{inCategory(name).length} {inCategory(name).length === 1 ? 'producto' : 'productos'}</span>
              </span>
              <IconButton icon="edit" label={`Editar ${name}`} onClick={() => setDialog({ type: 'edit', name })} />
              <IconButton icon="trash" tone="danger" label={`Eliminar ${name}`} onClick={() => askDelete(name)} />
            </li>
          ))}
        </ul>
      </Card>

      {dialog?.type === 'edit' && (
        <CategoryModal current={dialog.name} names={names} products={inCategory(dialog.name)} onSaved={() => done('Categoría guardada')} onClose={() => setDialog(null)} />
      )}
      {dialog?.type === 'delete' && <DeleteCategory name={dialog.name} names={names} onDeleted={() => done('Categoría eliminada')} onClose={() => setDialog(null)} />}
    </div>
  )
}

function CategoryModal({ current, names, products, onSaved, onClose }: { current: string; names: string[]; products: Product[]; onSaved: () => void; onClose: () => void }) {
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

function DeleteCategory({ name, names, onDeleted, onClose }: { name: string; names: string[]; onDeleted: () => void; onClose: () => void }) {
  const remove = useMutation({ mutationFn: () => saveCategories(names.filter((n) => n !== name)), onSuccess: onDeleted })

  return (
    <ConfirmDialog
      title="¿Eliminar categoría?"
      message={name}
      confirmLabel="Eliminar"
      confirmIcon="trash"
      busy={remove.isPending}
      error={remove.error?.message}
      onConfirm={() => remove.mutate()}
      onClose={onClose}
    />
  )
}
