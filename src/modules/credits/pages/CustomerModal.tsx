import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { Modal } from '@/components/organisms/Modal'
import { saveCustomer } from '../creditsApi'
import type { Customer } from '../types'

export function CustomerModal({ customer, onSaved, onClose }: { customer: Customer; onSaved: () => void; onClose: () => void }) {
  const [data, setData] = useState(customer)
  const [tried, setTried] = useState(false)
  const save = useMutation({ mutationFn: saveCustomer, onSuccess: onSaved })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setTried(true)
    if (data.name.trim()) save.mutate({ ...data, name: data.name.trim() })
  }

  return (
    <Modal title={customer.id ? 'Editar cliente' : 'Nuevo cliente'} icon="user" onClose={onClose}>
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
