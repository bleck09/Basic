import { ButtonGroup } from '@/components/atoms/ButtonGroup'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, type FieldValues } from 'react-hook-form'
import type { z } from 'zod'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { Input, type InputOnly } from '@/components/atoms/Input'
import { Card } from '@/components/molecules/Card'
import { DetailList, type Detail } from '@/components/molecules/DetailList'
import { FormField } from '@/components/molecules/FormField'

interface Props<T extends FieldValues> {
  title: string
  /** Ayuda que solo hace falta al editar. */
  subtitle?: string
  /** Ficha a medida para cuando solo se mira; sin ella salen los campos llenos en lista. */
  details?: Detail[]
  schema: z.ZodType<T, T>
  values: T
  fields: { name: keyof T & string; label: string; icon: IconName; required?: boolean; only?: InputOnly }[]
  onSave: (data: T) => Promise<unknown>
}

/** Primero se ven los datos; las casillas salen al pulsar "Editar", para no cambiar nada sin querer. */
export function ProfileSection<T extends FieldValues>({ title, subtitle, details, schema, values, fields, onSave }: Props<T>) {
  const [editing, setEditing] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({ resolver: zodResolver(schema as unknown as z.ZodType<FieldValues, FieldValues>), values })

  const submit = handleSubmit(async (data) => {
    try {
      await onSave(data as unknown as T)
      setEditing(false)
    } catch {
      setError('root', { message: 'No se pudieron guardar los cambios' })
    }
  })

  // Lo que está vacío no ocupa lugar.
  const filled = fields.map((f) => ({ icon: f.icon, label: f.label, value: String(values[f.name] ?? '') })).filter((item) => item.value)
  const items = details ?? filled

  return (
    <Card title={title}>
      {!editing ? (
        <>
          {items.length ? <DetailList compact={!details} grid={!!details} items={items} /> : <p className="text-sm text-muted">Todavía no hay datos.</p>}
          <Button key="edit" variant="secondary" className="w-full gap-2 rounded-full!" onClick={() => setEditing(true)}>
            <Icon name="edit" /> Editar
          </Button>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5 pt-2">
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((f) => (
              <FormField key={f.name} label={f.label} icon={f.icon} required={f.required} error={errors[f.name]?.message as string | undefined}>
                {(field) => <Input {...field} {...register(f.name)} only={f.only} />}
              </FormField>
            ))}
          </div>
          {errors.root && <Alert>{errors.root.message}</Alert>}
          <ButtonGroup end>
            <Button
              variant="secondary"
              onClick={() => {
                reset()
                setEditing(false)
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              Guardar cambios
            </Button>
          </ButtonGroup>
        </form>
      )}
    </Card>
  )
}
