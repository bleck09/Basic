import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Alert } from '@/components/atoms/Alert'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { PasswordInput } from '@/components/atoms/PasswordInput'
import { ComboBox, type Option } from '@/components/molecules/ComboBox'
import { FormField } from '@/components/molecules/FormField'
import { ImagePicker } from '@/components/molecules/ImagePicker'
import { RadioGroup } from '@/components/molecules/RadioGroup'
import { createSchema, editSchema, statusLabels, type SystemUser, type UserInput } from './types'

interface Props {
  user?: SystemUser
  roleOptions: Option[]
  onSave: (data: UserInput) => void
  onCancel: () => void
  saving: boolean
  error?: string
}

export function UserForm({ user, roleOptions, onSave, onCancel, saving, error }: Props) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<UserInput>({
    resolver: zodResolver(user ? editSchema : createSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      password: '',
      role: user?.role ?? 'user',
      status: user?.status ?? 'active',
      photo: user?.photo ?? '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="space-y-4">
      <Controller
        name="photo"
        control={control}
        render={({ field: { value, onChange } }) => <ImagePicker value={value} name={user?.name ?? ''} onChange={onChange} />}
      />
      <FormField label="Nombre" error={errors.name?.message}>
        {(field) => <Input {...field} {...register('name')} only="letters" />}
      </FormField>
      <FormField label="Correo" error={errors.email?.message}>
        {(field) => <Input {...field} {...register('email')} type="email" readOnly={!!user} />}
      </FormField>
      {!user && (
        <FormField label="Contraseña inicial" error={errors.password?.message}>
          {(field) => <PasswordInput {...field} {...register('password')} autoComplete="new-password" />}
        </FormField>
      )}
      <FormField label="Rol" error={errors.role?.message}>
        {(field) => (
          <Controller
            name="role"
            control={control}
            render={({ field: { value, onChange, onBlur } }) => (
              <ComboBox {...field} options={roleOptions} value={value} onChange={onChange} onBlur={onBlur} />
            )}
          />
        )}
      </FormField>
      <RadioGroup
        legend="Estado"
        options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
        {...register('status')}
      />
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          Guardar
        </Button>
      </div>
    </form>
  )
}
