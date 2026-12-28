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
import { FormField } from '@/components/molecules/FormField'

interface Props<T extends FieldValues> {
  title: string
  subtitle: string
  schema: z.ZodType<T, T>
  values: T
  fields: { name: keyof T & string; label: string; icon: IconName; required?: boolean; only?: InputOnly }[]
  onSave: (data: T) => Promise<unknown>
}

/** Formulario bloqueado hasta pulsar "Editar", para evitar cambios sin querer. */
export function ProfileSection<T extends FieldValues>({ title, subtitle, schema, values, fields, onSave }: Props<T>) {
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

  return (
    <Card>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="text-sm break-words text-muted">{subtitle}</p>
          </div>
          {!editing && (
            <Button key="edit" variant="secondary" className="gap-2" onClick={() => setEditing(true)}>
              <Icon name="edit" /> Editar
            </Button>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map((f) => (
            <FormField key={f.name} label={f.label} icon={f.icon} required={f.required} error={errors[f.name]?.message as string | undefined}>
              {(field) => <Input {...field} {...register(f.name)} only={f.only} readOnly={!editing} />}
            </FormField>
          ))}
        </div>
        {errors.root && <Alert>{errors.root.message}</Alert>}
        {editing && (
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
        )}
      </form>
    </Card>
  )
}
