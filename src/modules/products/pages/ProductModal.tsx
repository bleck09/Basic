import { useMutation, useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { Switch } from '@/components/atoms/Switch'
import { ComboBox } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { ImageDropzone } from '@/components/molecules/ImageDropzone'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { Modal } from '@/components/organisms/Modal'
import { listCategories, saveProduct } from '../productsApi'
import type { Product, Unit } from '../types'
import { useHiddenCategories } from '../useHiddenCategories'

/** Crear o editar un producto. */
export function ProductModal({ product, onSaved, onClose }: { product: Product; onSaved: () => void; onClose: () => void }) {
  const [data, setData] = useState(product)
  // Los números se escriben como texto para poder dejar el campo vacío.
  const [retail, setRetail] = useState(product.retail ? String(product.retail) : '')
  const [wholesale, setWholesale] = useState(product.wholesale ? String(product.wholesale) : '')
  const [from, setFrom] = useState(String(product.wholesaleFrom))
  const [tried, setTried] = useState(false)
  const set = (change: Partial<Product>) => setData((d) => ({ ...d, ...change }))
  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const hidden = useHiddenCategories()
  // Las deshabilitadas no se ofrecen, salvo la que el producto ya tenía.
  const options = categories.filter((c) => !hidden.includes(c) || c === product.category && !!product.id)
  // Si la categoría elegida no está entre las opciones, se usa la primera.
  const category = !options.length || options.includes(data.category) ? data.category : options[0]
  const save = useMutation({ mutationFn: saveProduct, onSuccess: onSaved })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (!data.name.trim() || !(Number(retail) > 0)) return
    save.mutate({ ...data, category, name: data.name.trim(), retail: Number(retail), wholesale: Number(wholesale), wholesaleFrom: Number(from) || 10 })
  }

  return (
    <Modal title={product.id ? 'Editar producto' : 'Nuevo producto'} icon="tag" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-4">
        <FormField label="Nombre" icon="tag" required error={tried && !data.name.trim() ? 'Escribe el nombre' : undefined}>
          {(field) => <Input {...field} maxLength={60} value={data.name} onChange={(e) => set({ name: e.target.value })} />}
        </FormField>
        <FormField label="Categoría" icon="grid">
          {(field) => <ComboBox {...field} value={category} onChange={(category) => set({ category })} options={options.map((c) => ({ value: c, label: c }))} />}
        </FormField>
        <RadioGroup
          legend="Se vende por"
          name="unit"
          selected={data.unit}
          options={[
            { value: 'kg', label: 'Kilo' },
            { value: 'unidad', label: 'Unidad' },
          ]}
          onChange={(e) => set({ unit: e.target.value as Unit })}
        />
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Precio menor (Bs)" required error={tried && !(Number(retail) > 0) ? 'Pon el precio' : undefined}>
            {(field) => <Input {...field} only="decimal" maxLength={8} value={retail} onChange={(e) => setRetail(e.target.value)} />}
          </FormField>
          <FormField label="Precio mayor (Bs)">
            {(field) => <Input {...field} only="decimal" maxLength={8} value={wholesale} onChange={(e) => setWholesale(e.target.value)} />}
          </FormField>
        </div>
        <FormField label={`Por mayor desde (${data.unit})`}>
          {(field) => <Input {...field} only="decimal" maxLength={6} value={from} onChange={(e) => setFrom(e.target.value)} />}
        </FormField>
        <ImageDropzone value={data.picture} onChange={(picture) => set({ picture })} />
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Disponible para vender</span>
          <Switch label="Disponible para vender" checked={data.active} onChange={(active) => set({ active })} />
        </div>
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
